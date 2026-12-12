import { healthStateFromFailure, interpretHealthResponse } from './health'
import { buildChatRequestBody, clampInput, takeRecentMessages } from './messages'
import type { ChatMessage } from './types'

describe('interpretHealthResponse', () => {
	it('returns online only for HTTP 200 with status ok', () => {
		expect(interpretHealthResponse(200, { status: 'ok', model: 'ask-rodo', busy: false })).toBe('online')
		expect(interpretHealthResponse(200, { status: 'ok', model: 'ask-rodo', busy: true })).toBe('online')
	})

	it('treats non-200, bad payloads, and failures as sleeping', () => {
		expect(interpretHealthResponse(503, { status: 'ok' })).toBe('sleeping')
		expect(interpretHealthResponse(530, null)).toBe('sleeping')
		expect(interpretHealthResponse(200, { status: 'degraded' })).toBe('sleeping')
		expect(interpretHealthResponse(200, null)).toBe('sleeping')
		expect(healthStateFromFailure()).toBe('sleeping')
	})
})

describe('message helpers', () => {
	it('clamps input length and keeps the last six messages', () => {
		expect(clampInput('a'.repeat(520)).length).toBe(500)

		const messages: ChatMessage[] = Array.from({ length: 8 }, (_, index) => ({
			role: index % 2 === 0 ? 'user' : 'assistant',
			content: `m${index}`
		}))

		const recent = takeRecentMessages(messages)
		expect(recent).toHaveLength(6)
		expect(recent[0]?.content).toBe('m2')
		expect(recent[5]?.content).toBe('m7')
		expect(buildChatRequestBody(messages).messages).toHaveLength(6)
	})
})
