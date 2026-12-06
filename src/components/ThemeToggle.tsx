import { useEffect, useState } from 'react'
import { FiMoon, FiSun } from 'react-icons/fi'
import posthog from '../posthog'

type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'
const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)')
const systemTheme = (): Theme => (darkQuery().matches ? 'dark' : 'light')

const pinnedTheme = (): Theme | null => {
	try {
		const value = localStorage.getItem(STORAGE_KEY)
		return value === 'light' || value === 'dark' ? value : null
	} catch {
		return null
	}
}

/**
 * index.html sets <html data-theme> before first paint (pinned choice, else the system's).
 * This keeps it in sync: it follows the system until the visitor picks a theme here.
 */
const ThemeToggle = ({ className }: { className?: string }) => {
	const [theme, setTheme] = useState<Theme>(() => pinnedTheme() ?? systemTheme())

	useEffect(() => {
		const query = darkQuery()
		const onSystemChange = () => {
			if (pinnedTheme()) return
			const next = systemTheme()
			document.documentElement.dataset.theme = next
			setTheme(next)
		}
		query.addEventListener('change', onSystemChange)
		return () => query.removeEventListener('change', onSystemChange)
	}, [])

	const toggle = () => {
		const next: Theme = theme === 'dark' ? 'light' : 'dark'
		document.documentElement.dataset.theme = next
		try {
			localStorage.setItem(STORAGE_KEY, next)
		} catch {
			// Storage can be blocked; the toggle still works for this visit.
		}
		posthog.capture('theme_changed', { theme: next })
		setTheme(next)
	}

	const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'

	return (
		<button type="button" onClick={toggle} className={className} aria-label={label} title={label}>
			{theme === 'dark' ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}
		</button>
	)
}

export default ThemeToggle
