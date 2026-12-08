export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'theme'
export const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)'

export function isTheme(value: string | null): value is Theme {
	return value === 'light' || value === 'dark'
}

export function getDarkSchemeMediaQuery(): MediaQueryList {
	return window.matchMedia(DARK_SCHEME_QUERY)
}

export function getSystemTheme(): Theme {
	return getDarkSchemeMediaQuery().matches ? 'dark' : 'light'
}

export function getPinnedTheme(): Theme | null {
	try {
		const value = localStorage.getItem(THEME_STORAGE_KEY)
		return isTheme(value) ? value : null
	} catch {
		return null
	}
}

export function resolveInitialTheme(): Theme {
	return getPinnedTheme() ?? getSystemTheme()
}

export function applyTheme(theme: Theme): void {
	document.documentElement.dataset.theme = theme
}

export function persistTheme(theme: Theme): void {
	try {
		localStorage.setItem(THEME_STORAGE_KEY, theme)
	} catch {
		// Storage can be blocked; the toggle still works for this visit.
	}
}
