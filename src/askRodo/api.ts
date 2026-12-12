import { CHAT_TIMEOUT_MS, HEALTH_TIMEOUT_MS } from './constants'
import { getAskRodoApiUrl } from './config'
import { healthStateFromFailure, interpretHealthResponse } from './health'
import { createSseParser } from './parseSse'
import type { ChatMessage, HealthPayload, HealthState, StreamChatHandlers } from './types'

export { getAskRodoApiUrl } from './config'
export { interpretHealthResponse, healthStateFromFailure } from './health'
export { createSseParser, parseSseBlock } from './parseSse'
export { buildChatRequestBody, clampInput, takeRecentMessages } from './messages'

async function readJsonSafe(response: Response): Promise<HealthPayload | null> {
	try {
		return (await response.json()) as HealthPayload
	} catch {
		return null
	}
}

export async function checkAskRodoHealth(signal?: AbortSignal): Promise<Exclude<HealthState, 'checking'>> {
	const controller = new AbortController()
	const timeoutId = window.setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS)

	const onExternalAbort = () => controller.abort()
	signal?.addEventListener('abort', onExternalAbort, { once: true })

	try {
		const response = await fetch(`${getAskRodoApiUrl()}/api/health`, {
			method: 'GET',
			signal: controller.signal,
			headers: { Accept: 'application/json' }
		})
		const payload = await readJsonSafe(response)
		return interpretHealthResponse(response.status, payload)
	} catch {
		return healthStateFromFailure()
	} finally {
		window.clearTimeout(timeoutId)
		signal?.removeEventListener('abort', onExternalAbort)
	}
}

function httpErrorMessage(status: number): string {
	if (status === 429) return 'rateLimited'
	if (status === 413) return 'messageTooLong'
	if (status >= 500) return 'serverUnavailable'
	return 'requestFailed'
}

export type StreamChatResult = {
	ok: boolean
	errorKey?: string
	errorMessage?: string
}

/**
 * POSTs chat history and consumes the SSE response, invoking handlers for queued/delta/done/error.
 * Callers should abort via `signal` on close/reset.
 */
export async function streamAskRodoChat(
	messages: readonly ChatMessage[],
	handlers: StreamChatHandlers,
	signal?: AbortSignal
): Promise<StreamChatResult> {
	const controller = new AbortController()
	const timeoutId = window.setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS)
	const onExternalAbort = () => controller.abort()
	signal?.addEventListener('abort', onExternalAbort, { once: true })

	try {
		const response = await fetch(`${getAskRodoApiUrl()}/api/chat`, {
			method: 'POST',
			signal: controller.signal,
			headers: {
				Accept: 'text/event-stream',
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ messages })
		})

		if (!response.ok) {
			const errorKey = httpErrorMessage(response.status)
			handlers.onError?.(errorKey)
			return { ok: false, errorKey }
		}

		if (!response.body) {
			handlers.onError?.('requestFailed')
			return { ok: false, errorKey: 'requestFailed' }
		}

		const reader = response.body.getReader()
		const decoder = new TextDecoder()
		const parser = createSseParser()
		let sawDone = false
		let streamError: string | undefined

		const dispatch = (events: ReturnType<typeof parser.feed>) => {
			for (const event of events) {
				if (event.kind === 'queued') handlers.onQueued?.()
				else if (event.kind === 'delta') handlers.onDelta?.(event.text)
				else if (event.kind === 'done') {
					sawDone = true
					handlers.onDone?.()
				} else if (event.kind === 'error') {
					streamError = event.message
					handlers.onError?.(event.message)
				}
			}
		}

		while (true) {
			const { done, value } = await reader.read()
			if (done) break
			dispatch(parser.feed(decoder.decode(value, { stream: true })))
			if (streamError) break
		}

		dispatch(parser.feed(decoder.decode()))
		dispatch(parser.flush())

		if (streamError) return { ok: false, errorMessage: streamError }
		if (!sawDone) handlers.onDone?.()
		return { ok: true }
	} catch (error) {
		if (signal?.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
			return { ok: false, errorKey: 'aborted' }
		}
		handlers.onError?.('requestFailed')
		return { ok: false, errorKey: 'requestFailed' }
	} finally {
		window.clearTimeout(timeoutId)
		signal?.removeEventListener('abort', onExternalAbort)
	}
}
