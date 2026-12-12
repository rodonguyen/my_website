export type ChatRole = 'user' | 'assistant'

export type ChatMessage = {
	role: ChatRole
	content: string
}

export type HealthState = 'online' | 'sleeping' | 'checking'

export type HealthPayload = {
	status?: unknown
	model?: unknown
	busy?: unknown
}

export type SseEvent =
	| { kind: 'queued' }
	| { kind: 'delta'; text: string }
	| { kind: 'done' }
	| { kind: 'error'; message: string }
	| { kind: 'ignored' }

export type StreamChatHandlers = {
	onQueued?: () => void
	onDelta?: (text: string) => void
	onDone?: () => void
	onError?: (message: string) => void
}
