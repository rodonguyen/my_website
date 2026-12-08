import { useEffect, useState } from 'react'
import { FiMoon, FiSun } from 'react-icons/fi'
import posthog from '../posthog'
import {
	applyTheme,
	getDarkSchemeMediaQuery,
	getPinnedTheme,
	persistTheme,
	resolveInitialTheme,
	type Theme
} from '../utils/theme'

/**
 * index.html sets <html data-theme> before first paint (pinned choice, else the system's).
 * This keeps it in sync: it follows the system until the visitor picks a theme here.
 */
const ThemeToggle = ({ className }: { className?: string }) => {
	const [theme, setTheme] = useState<Theme>(resolveInitialTheme)

	useEffect(() => {
		const query = getDarkSchemeMediaQuery()
		const onSystemChange = (event: MediaQueryListEvent) => {
			if (getPinnedTheme()) return
			const next: Theme = event.matches ? 'dark' : 'light'
			applyTheme(next)
			setTheme(next)
		}
		query.addEventListener('change', onSystemChange)
		return () => query.removeEventListener('change', onSystemChange)
	}, [])

	const toggle = () => {
		const next: Theme = theme === 'dark' ? 'light' : 'dark'
		applyTheme(next)
		persistTheme(next)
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
