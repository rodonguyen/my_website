import { createSseParser, parseSseBlock } from './parseSse'

describe('parseSseBlock', () => {
	it('parses queued, delta, and done data events', () => {
		expect(parseSseBlock('data: {"status":"queued"}')).toEqual({ kind: 'queued' })
		expect(parseSseBlock('data: {"delta":"Hello"}')).toEqual({ kind: 'delta', text: 'Hello' })
		expect(parseSseBlock('data: {"done":true}')).toEqual({ kind: 'done' })
	})

	it('parses named error events and error payloads', () => {
		expect(parseSseBlock('event: error\ndata: {"error":"GPU busy"}')).toEqual({
			kind: 'error',
			message: 'GPU busy'
		})
		expect(parseSseBlock('data: {"error":"boom"}')).toEqual({ kind: 'error', message: 'boom' })
	})

	it('ignores comments, empty blocks, and unknown payloads', () => {
		expect(parseSseBlock(': keep-alive')).toEqual({ kind: 'ignored' })
		expect(parseSseBlock('data: {"foo":1}')).toEqual({ kind: 'ignored' })
		expect(parseSseBlock('data: not-json')).toEqual({ kind: 'ignored' })
	})
})

describe('createSseParser', () => {
	it('buffers partial chunks across feed calls', () => {
		const parser = createSseParser()
		expect(parser.feed('data: {"del')).toEqual([])
		expect(parser.feed('ta":"Hi"}\n\n')).toEqual([{ kind: 'delta', text: 'Hi' }])
	})

	it('emits multiple events from a single chunk and flushes leftovers', () => {
		const parser = createSseParser()
		expect(
			parser.feed('data: {"status":"queued"}\n\ndata: {"delta":"A"}\n\ndata: {"done":true}\n\n')
		).toEqual([{ kind: 'queued' }, { kind: 'delta', text: 'A' }, { kind: 'done' }])

		expect(parser.feed('data: {"delta":"tail"}')).toEqual([])
		expect(parser.flush()).toEqual([{ kind: 'delta', text: 'tail' }])
	})
})
