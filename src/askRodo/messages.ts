import { MAX_CONTEXT_MESSAGES, MAX_INPUT_CHARS } from './constants'
import type { ChatMessage } from './types'

export function clampInput(raw: string, max = MAX_INPUT_CHARS): string {
	return raw.slice(0, max)
}

/** Keep only the most recent messages for the chat request body. */
export function takeRecentMessages(messages: readonly ChatMessage[], limit = MAX_CONTEXT_MESSAGES): ChatMessage[] {
	if (messages.length <= limit) return messages.map((message) => ({ ...message }))
	return messages.slice(-limit).map((message) => ({ ...message }))
}

export function buildChatRequestBody(messages: readonly ChatMessage[]): { messages: ChatMessage[] } {
	return { messages: takeRecentMessages(messages) }
}
