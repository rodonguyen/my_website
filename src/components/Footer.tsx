import { Link } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import {
	EMAIL_ADDRESS,
	EMAIL_HREF,
	GITHUB_HREF,
	INSTAGRAM_HREF,
	LINKEDIN_HREF,
	SUBSTACK_HREF,
	X_HREF,
	YOUTUBE_HREF
} from '../data/links'
import { externalSiteLink } from './SiteLink'

const Footer = () => {
	const { t } = useTranslation()
	const year = new Date().getFullYear()

	return (
		<footer className="site-footer site-w">
			<p>
				<Trans
					i18nKey="home.sayHi"
					values={{ email: EMAIL_ADDRESS }}
					components={{
						emailLink: <a href={EMAIL_HREF} className="site-link" />,
						githubLink: externalSiteLink(GITHUB_HREF),
						linkedinLink: externalSiteLink(LINKEDIN_HREF),
						xLink: externalSiteLink(X_HREF),
						instaLink: externalSiteLink(INSTAGRAM_HREF),
						youtubeLink: externalSiteLink(YOUTUBE_HREF),
						substackLink: externalSiteLink(SUBSTACK_HREF)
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
