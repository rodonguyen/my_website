import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import LanguageSwitcher from './LanguageSwitcher'
import ThemeToggle from './ThemeToggle'

const NavBar = () => {
	const { t } = useTranslation()

	return (
		<div className="site-top site-w">
			<Link to="/" className="site-quiet font-bold">
				Rodo
			</Link>
			<nav>
				<Link to="/apps" className="site-quiet">
					{t('nav.apps')}
				</Link>
				<Link to="/career" className="site-quiet">
					{t('nav.career')}
				</Link>
				<Link to="/list100" className="site-quiet">
					{t('nav.list100')}
				</Link>
				<LanguageSwitcher className="site-quiet" />
				<ThemeToggle className="site-quiet inline-flex items-center" />
			</nav>
		</div>
	)
}

export default NavBar
