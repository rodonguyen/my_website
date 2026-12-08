import { vi } from 'vitest'
import { applyTheme, getPinnedTheme, isTheme, persistTheme, resolveInitialTheme, THEME_STORAGE_KEY } from './theme'

function createMemoryStorage(): Storage {
	const store = new Map<string, string>()
	return {
		get length() {
			return store.size
		},
		clear: () => store.clear(),
		getItem: (key: string) => store.get(key) ?? null,
		key: (index: number) => Array.from(store.keys())[index] ?? null,
		removeItem: (key: string) => {
			store.delete(key)
		},
		setItem: (key: string, value: string) => {
			store.set(key, value)
		}
	}
}

function mockMatchMedia(matches: boolean) {
	Object.defineProperty(window, 'matchMedia', {
		writable: true,
		value: vi.fn().mockImplementation((query: string) => ({
			matches,
			media: query,
			onchange: null,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			addListener: vi.fn(),
			removeListener: vi.fn(),
			dispatchEvent: vi.fn()
		}))
	})
}

describe('theme utilities', () => {
	beforeEach(() => {
		vi.stubGlobal('localStorage', createMemoryStorage())
		delete document.documentElement.dataset.theme
		mockMatchMedia(false)
	})

	afterEach(() => {
		vi.unstubAllGlobals()
	})

	it('validates theme literals', () => {
		expect(isTheme('light')).toBe(true)
		expect(isTheme('dark')).toBe(true)
		expect(isTheme('sepia')).toBe(false)
		expect(isTheme(null)).toBe(false)
	})

	it('reads pinned theme from localStorage and ignores invalid values', () => {
		expect(getPinnedTheme()).toBeNull()

		localStorage.setItem(THEME_STORAGE_KEY, 'dark')
		expect(getPinnedTheme()).toBe('dark')

		localStorage.setItem(THEME_STORAGE_KEY, 'invalid')
		expect(getPinnedTheme()).toBeNull()
	})

	it('resolves pinned theme over system preference and falls back to system', () => {
		mockMatchMedia(true)
		expect(resolveInitialTheme()).toBe('dark')

		persistTheme('light')
		expect(resolveInitialTheme()).toBe('light')
	})

	it('handles blocked localStorage gracefully', () => {
		vi.stubGlobal('localStorage', {
			getItem: () => {
				throw new Error('SecurityError')
			},
			setItem: () => {
				throw new Error('SecurityError')
			}
		})

		expect(getPinnedTheme()).toBeNull()
		expect(() => persistTheme('dark')).not.toThrow()
	})

	it('applies theme to documentElement dataset', () => {
		applyTheme('dark')
		expect(document.documentElement.dataset.theme).toBe('dark')

		applyTheme('light')
		expect(document.documentElement.dataset.theme).toBe('light')
	})
})
