import { Link } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import { Hyperlink } from '../utils/utils'
import {
	EMAIL_HREF,
	GITHUB_HREF,
	INSTAGRAM_HREF,
	LINKEDIN_HREF,
	SUBSTACK_HREF,
	X_HREF,
	YOUTUBE_HREF
} from './SocialIcons'

const EMAIL = EMAIL_HREF.replace('mailto:', '')

const Footer = () => {
	const { t } = useTranslation()
	const year = new Date().getFullYear()
	const ext = (href: string) => <Hyperlink href={href} className="site-link" />

	return (
		<footer className="site-footer site-w">
			<p>
				<Trans
					i18nKey="home.sayHi"
					values={{ email: EMAIL }}
					components={{
						emailLink: <a href={EMAIL_HREF} className="site-link" />,
						githubLink: ext(GITHUB_HREF),
						linkedinLink: ext(LINKEDIN_HREF),
						xLink: ext(X_HREF),
						instaLink: ext(INSTAGRAM_HREF),
						youtubeLink: ext(YOUTUBE_HREF),
						substackLink: ext(SUBSTACK_HREF)
					}}
				/>
			</p>
			<p className="soft">
				{t('footer.copyright', { year })} ·{' '}
				<Link to="/visitors" className="site-quiet">
					{t('footer.visitors')}
				</Link>
			</p>
		</footer>
	)
}

export default Footer
