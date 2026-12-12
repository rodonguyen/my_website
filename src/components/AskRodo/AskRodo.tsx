import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { FiMessageCircle, FiSend, FiTrash2, FiX } from 'react-icons/fi'
import {
	buildChatRequestBody,
	checkAskRodoHealth,
	clampInput,
	streamAskRodoChat
} from '../../askRodo/api'
import {
	INPUT_COUNTER_THRESHOLD,
	MAX_INPUT_CHARS,
	STARTER_QUESTION_KEYS
} from '../../askRodo/constants'
import type { ChatMessage, HealthState } from '../../askRodo/types'
import posthog from '../../posthog'

type UiMessage = ChatMessage & {
	id: string
	pending?: boolean
	error?: boolean
}

function createId() {
	return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function resolveErrorText(t: (key: string) => string, keyOrMessage: string): string {
	const known = new Set(['rateLimited', 'messageTooLong', 'serverUnavailable', 'requestFailed', 'aborted'])
	if (known.has(keyOrMessage)) return t(`askRodo.errors.${keyOrMessage}`)
	return keyOrMessage
}

const AskRodo = () => {
	const { t } = useTranslation()
	const panelId = useId()
	const listRef = useRef<HTMLDivElement>(null)
	const inputRef = useRef<HTMLTextAreaElement>(null)
	const streamAbortRef = useRef<AbortController | null>(null)
	const healthAbortRef = useRef<AbortController | null>(null)

	const [open, setOpen] = useState(false)
	const [health, setHealth] = useState<HealthState>('checking')
	const [messages, setMessages] = useState<UiMessage[]>([])
	const [input, setInput] = useState('')
	const [streaming, setStreaming] = useState(false)
	const [queued, setQueued] = useState(false)

	const sleeping = health === 'sleeping'
	const healthReady = health === 'online'
	const canSend = open && healthReady && !streaming && input.trim().length > 0

	const abortInFlight = () => {
		streamAbortRef.current?.abort()
		streamAbortRef.current = null
		setStreaming(false)
		setQueued(false)
	}

	const refreshHealth = async () => {
		healthAbortRef.current?.abort()
		const controller = new AbortController()
		healthAbortRef.current = controller
		setHealth('checking')
		const next = await checkAskRodoHealth(controller.signal)
		if (!controller.signal.aborted) setHealth(next)
	}

	useEffect(() => {
		if (!open) {
			healthAbortRef.current?.abort()
			return
		}
		void refreshHealth()
		const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40)
		return () => {
			window.clearTimeout(focusTimer)
			healthAbortRef.current?.abort()
		}
	}, [open])

	useEffect(() => {
		if (!open) return
		const node = listRef.current
		if (!node) return
		node.scrollTop = node.scrollHeight
	}, [messages, queued, open])

	useEffect(() => {
		return () => {
			abortInFlight()
			healthAbortRef.current?.abort()
		}
	}, [])

	const closePanel = () => {
		abortInFlight()
		setOpen(false)
	}

	const resetChat = () => {
		abortInFlight()
		setMessages([])
		setInput('')
		posthog.capture('ask_rodo_reset')
	}

	const sendContent = async (raw: string) => {
		const content = clampInput(raw.trim())
		if (!content || streaming || !healthReady) return

		const userMessage: UiMessage = { id: createId(), role: 'user', content }
		const assistantId = createId()
		const assistantMessage: UiMessage = {
			id: assistantId,
			role: 'assistant',
			content: '',
			pending: true
		}

		const history = [...messages, userMessage]
		setMessages([...history, assistantMessage])
		setInput('')
		setStreaming(true)
		setQueued(false)
		posthog.capture('ask_rodo_message_sent', { length: content.length })

		const controller = new AbortController()
		streamAbortRef.current = controller

		const { messages: payload } = buildChatRequestBody(history)

		const result = await streamAskRodoChat(
			payload,
			{
				onQueued: () => setQueued(true),
				onDelta: (text) => {
					setQueued(false)
					setMessages((current) =>
						current.map((message) =>
							message.id === assistantId
								? { ...message, content: message.content + text, pending: false }
								: message
						)
					)
				},
				onDone: () => {
					setQueued(false)
					setMessages((current) =>
						current.map((message) =>
							message.id === assistantId ? { ...message, pending: false } : message
						)
					)
				},
				onError: (keyOrMessage) => {
					setQueued(false)
					const text = resolveErrorText(t, keyOrMessage)
					setMessages((current) =>
						current.map((message) =>
							message.id === assistantId
								? { ...message, content: text, pending: false, error: true }
								: message
						)
					)
				}
			},
			controller.signal
		)

		if (result.errorKey === 'aborted') {
			setMessages((current) => current.filter((message) => message.id !== assistantId || message.content))
		} else if (result.errorKey && result.errorKey !== 'aborted') {
			setMessages((current) =>
				current.map((message) => {
					if (message.id !== assistantId) return message
					if (message.content && !message.pending) return message
					return {
						...message,
						content: resolveErrorText(t, result.errorKey as string),
						pending: false,
						error: true
					}
				})
			)
		}

		if (streamAbortRef.current === controller) streamAbortRef.current = null
		setStreaming(false)
		setQueued(false)
	}

	const onSubmit = (event: FormEvent) => {
		event.preventDefault()
		void sendContent(input)
	}

	const onLauncherClick = () => {
		if (open) {
			closePanel()
			return
		}
		setOpen(true)
		posthog.capture('ask_rodo_opened')
	}

	const statusLabel =
		health === 'online'
			? t('askRodo.statusOnline')
			: health === 'sleeping'
				? t('askRodo.statusSleeping')
				: t('askRodo.statusChecking')

	const nearLimit = input.length >= INPUT_COUNTER_THRESHOLD

	return (
		<div className="ask-rodo">
			{open ? (
				<section
					id={panelId}
					className="ask-rodo__panel"
					role="dialog"
					aria-modal="false"
					aria-label={t('askRodo.title')}
				>
					<header className="ask-rodo__header">
						<div>
							<p className="ask-rodo__title">{t('askRodo.title')}</p>
							<p className="ask-rodo__subtitle">{t('askRodo.subtitle')}</p>
							<p className="ask-rodo__status">
								<span
									className={`ask-rodo__status-dot ask-rodo__status-dot--${health}`}
									aria-hidden="true"
								/>
								<span>{statusLabel}</span>
							</p>
						</div>
						<div className="ask-rodo__header-actions">
							<button
								type="button"
								className="ask-rodo__icon-btn"
								onClick={resetChat}
								aria-label={t('askRodo.reset')}
								title={t('askRodo.reset')}
								disabled={messages.length === 0 && !streaming}
							>
								<FiTrash2 aria-hidden="true" />
							</button>
							<button
								type="button"
								className="ask-rodo__icon-btn"
								onClick={closePanel}
								aria-label={t('askRodo.close')}
								title={t('askRodo.close')}
							>
								<FiX aria-hidden="true" />
							</button>
						</div>
					</header>

					<div className="ask-rodo__body" ref={listRef}>
						{sleeping ? <p className="ask-rodo__sleeping">{t('askRodo.sleepingNotice')}</p> : null}

						{messages.length === 0 ? (
							<div className="ask-rodo__starters" role="list">
								{STARTER_QUESTION_KEYS.map((key) => (
									<button
										key={key}
										type="button"
										role="listitem"
										className="ask-rodo__chip"
										disabled={!healthReady || streaming}
										onClick={() => void sendContent(t(`askRodo.starters.${key}`))}
									>
										{t(`askRodo.starters.${key}`)}
									</button>
								))}
							</div>
						) : (
							<div className="ask-rodo__messages" aria-live="polite">
								{messages.map((message) => (
									<div
										key={message.id}
										className={[
											'ask-rodo__bubble',
											message.role === 'user' ? 'ask-rodo__bubble--user' : 'ask-rodo__bubble--assistant',
											message.error ? 'ask-rodo__bubble--error' : ''
										]
											.filter(Boolean)
											.join(' ')}
									>
										{message.content || (message.pending ? '…' : '')}
									</div>
								))}
							</div>
						)}

						{queued ? <p className="ask-rodo__meta">{t('askRodo.queued')}</p> : null}
					</div>

					<form className="ask-rodo__composer" onSubmit={onSubmit}>
						<div className="ask-rodo__composer-row">
							<textarea
								ref={inputRef}
								className="ask-rodo__input"
								rows={2}
								value={input}
								maxLength={MAX_INPUT_CHARS}
								placeholder={!healthReady ? t('askRodo.inputDisabled') : t('askRodo.placeholder')}
								disabled={!healthReady || streaming}
								onChange={(event) => setInput(clampInput(event.target.value))}
								onKeyDown={(event) => {
									if (event.key === 'Enter' && !event.shiftKey) {
										event.preventDefault()
										void sendContent(input)
									}
								}}
								aria-label={t('askRodo.placeholder')}
							/>
							<button
								type="submit"
								className="ask-rodo__send"
								disabled={!canSend}
								aria-label={t('askRodo.send')}
								title={t('askRodo.send')}
							>
								<FiSend aria-hidden="true" />
							</button>
						</div>
						{nearLimit ? (
							<p className={`ask-rodo__counter${input.length >= MAX_INPUT_CHARS ? ' ask-rodo__counter--warn' : ''}`}>
								{input.length}/{MAX_INPUT_CHARS}
							</p>
						) : null}
					</form>
				</section>
			) : null}

			<button
				type="button"
				className="ask-rodo__launcher"
				onClick={onLauncherClick}
				aria-expanded={open}
				aria-controls={open ? panelId : undefined}
				aria-label={open ? t('askRodo.close') : t('askRodo.open')}
				title={open ? t('askRodo.close') : t('askRodo.open')}
			>
				{open ? <FiX aria-hidden="true" /> : <FiMessageCircle aria-hidden="true" />}
			</button>
		</div>
	)
}

export default AskRodo
