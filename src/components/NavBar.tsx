import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FiMenu, FiX } from 'react-icons/fi'
import LanguageSwitcher from './LanguageSwitcher'
import ThemeToggle from './ThemeToggle'

const NavBar = ({ onContactClick }: { onContactClick?: () => void }) => {
	const { t } = useTranslation()
	const { pathname } = useLocation()
	const [menuOpen, setMenuOpen] = useState(false)
	const headerRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		setMenuOpen(false)
	}, [pathname])

	useEffect(() => {
		if (!menuOpen) return

		const onPointerDown = (event: MouseEvent) => {
			if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
				setMenuOpen(false)
			}
		}
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setMenuOpen(false)
		}

		document.addEventListener('mousedown', onPointerDown)
		document.addEventListener('keydown', onKeyDown)
		return () => {
			document.removeEventListener('mousedown', onPointerDown)
			document.removeEventListener('keydown', onKeyDown)
		}
	}, [menuOpen])

	const handleContact = () => {
		setMenuOpen(false)
		onContactClick?.()
	}

	return (
		<header ref={headerRef} className="site-top-wrap">
			<div className="site-top site-w">
				<Link to="/" className="site-quiet font-bold">
					Rodo
				</Link>
				<button
					type="button"
					className="site-nav-toggle site-quiet"
					onClick={() => setMenuOpen((open) => !open)}
					aria-expanded={menuOpen}
					aria-controls="site-nav-menu"
					aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
				>
					{menuOpen ? <FiX size={20} aria-hidden="true" /> : <FiMenu size={20} aria-hidden="true" />}
				</button>
				<nav id="site-nav-menu" className={menuOpen ? 'site-nav--open' : undefined}>
					<Link to="/apps" className="site-quiet" onClick={() => setMenuOpen(false)}>
						{t('nav.apps')}
					</Link>
					<Link to="/career" className="site-quiet" onClick={() => setMenuOpen(false)}>
						{t('nav.career')}
					</Link>
					<Link to="/list100" className="site-quiet" onClick={() => setMenuOpen(false)}>
						{t('nav.list100')}
					</Link>
					<button type="button" onClick={handleContact} className="site-quiet site-nav__contact">
						{t('nav.contact')}
					</button>
					<span className="site-nav-menu__controls">
						<LanguageSwitcher className="site-quiet site-nav__lang" />
						<ThemeToggle className="site-quiet site-nav__theme inline-flex items-center" />
					</span>
				</nav>
			</div>
		</header>
	)
}

export default NavBar
