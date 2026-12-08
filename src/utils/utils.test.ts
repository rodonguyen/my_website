import { changeWindowTitle, DEFAULT_WINDOW_TITLE, formatMonth, getWindowTitle } from './utils'

describe('utils', () => {
	describe('getWindowTitle & changeWindowTitle', () => {
		it('resolves known route paths to expected window titles', () => {
			expect(getWindowTitle('/')).toBe('Rodo')
			expect(getWindowTitle('/apps')).toBe('Projects')
			expect(getWindowTitle('/list100')).toBe('List 100')
			expect(getWindowTitle('/apps/timeihaveleft')).toBe('Time I Have Left')
			expect(getWindowTitle('/visitors')).toBe('MapMyVisitors')
			expect(getWindowTitle('/privacy')).toBe('Privacy')
			expect(getWindowTitle('/ickg26')).toBe('ICKG 2026')
		})

		it('falls back to the default title for unknown routes', () => {
			expect(getWindowTitle('/career')).toBe(DEFAULT_WINDOW_TITLE)
			expect(getWindowTitle('/unknown')).toBe(DEFAULT_WINDOW_TITLE)
		})

		it('updates document.title via changeWindowTitle', () => {
			changeWindowTitle('/apps')
			expect(document.title).toBe('Projects')
		})
	})

	describe('formatMonth', () => {
		it('formats ISO date strings as short month and year', () => {
			expect(formatMonth('2026-06-29', 'en')).toBe('Jun 2026')
		})

		it('returns the original input when the date cannot be parsed', () => {
			expect(formatMonth('not-a-date', 'en')).toBe('not-a-date')
		})
	})
})
