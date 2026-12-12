import type { SseEvent } from './types'

function parseDataPayload(data: string, eventType: string): SseEvent {
	const trimmed = data.trim()
	if (!trimmed || trimmed === '[DONE]') {
		return eventType === 'error' ? { kind: 'error', message: 'Unknown stream error' } : { kind: 'ignored' }
	}

	let parsed: unknown
	try {
		parsed = JSON.parse(trimmed)
	} catch {
		if (eventType === 'error') return { kind: 'error', message: trimmed }
		return { kind: 'ignored' }
	}

	if (!parsed || typeof parsed !== 'object') return { kind: 'ignored' }
	const record = parsed as Record<string, unknown>

	if (eventType === 'error' || typeof record.error === 'string') {
		const message = typeof record.error === 'string' ? record.error : 'Unknown stream error'
		return { kind: 'error', message }
	}

	if (record.status === 'queued') return { kind: 'queued' }
	if (record.done === true) return { kind: 'done' }
	if (typeof record.delta === 'string') return { kind: 'delta', text: record.delta }

	return { kind: 'ignored' }
}

/**
 * Parses one SSE event block (lines separated by `\n`, blocks by blank line).
 * Supports `event:` + `data:` lines; multiple `data:` lines are joined with `\n`.
 */
export function parseSseBlock(block: string): SseEvent {
	const lines = block.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')
	let eventType = 'message'
	const dataLines: string[] = []

	for (const line of lines) {
		if (!line || line.startsWith(':')) continue
		if (line.startsWith('event:')) {
			eventType = line.slice(6).trim()
			continue
		}
		if (line.startsWith('data:')) {
			dataLines.push(line.slice(5).trimStart())
		}
	}

	if (dataLines.length === 0) return { kind: 'ignored' }
	return parseDataPayload(dataLines.join('\n'), eventType)
}

export type SseParser = {
	feed: (chunk: string) => SseEvent[]
	flush: () => SseEvent[]
}

/** Incremental SSE parser for ReadableStream chunks. */
export function createSseParser(): SseParser {
	let buffer = ''

	const consumeCompleteBlocks = (): SseEvent[] => {
		const events: SseEvent[] = []
		buffer = buffer.replace(/\r\n/g, '\n').replace(/\r/g, '\n')

		let separator = buffer.indexOf('\n\n')
		while (separator !== -1) {
			const block = buffer.slice(0, separator)
			buffer = buffer.slice(separator + 2)
			if (block.trim()) {
				const event = parseSseBlock(block)
				if (event.kind !== 'ignored') events.push(event)
			}
			separator = buffer.indexOf('\n\n')
		}

		return events
	}

	return {
		feed(chunk: string) {
			buffer += chunk
			return consumeCompleteBlocks()
		},
		flush() {
			if (!buffer.trim()) {
				buffer = ''
				return []
			}
			const leftover = buffer
			buffer = ''
			const event = parseSseBlock(leftover)
			return event.kind === 'ignored' ? [] : [event]
		}
	}
}
