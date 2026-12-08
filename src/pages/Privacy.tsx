import { Trans, useTranslation } from 'react-i18next'
import { externalSiteLink } from '../components/SiteLink'
import { EMAIL_ADDRESS, EMAIL_HREF } from '../data/links'
import { usePageTitle } from '../hooks/useDocumentTitle'

const GOOGLE_PRIVACY_HREF = 'https://policies.google.com/privacy'
const POSTHOG_PRIVACY_HREF = 'https://posthog.com/privacy'

const Privacy = () => {
	const { t } = useTranslation()
	usePageTitle('/privacy')

	return (
		<article className="privacy site-w">
			<h1>{t('privacy.title')}</h1>
			<p>{t('privacy.lead')}</p>
			<h2>{t('privacy.collectedTitle')}</h2>
			<p>{t('privacy.collected')}</p>
			<h2>{t('privacy.useTitle')}</h2>
			<p>{t('privacy.use')}</p>
			<h2>{t('privacy.choicesTitle')}</h2>
			<p>
				<Trans
					i18nKey="privacy.choices"
					values={{ email: EMAIL_ADDRESS }}
					components={{
						googleLink: externalSiteLink(GOOGLE_PRIVACY_HREF),
						posthogLink: externalSiteLink(POSTHOG_PRIVACY_HREF),
						emailLink: <a href={EMAIL_HREF} className="site-link" />
					}}
				/>
			</p>
		</article>
	)
}

export default Privacy
