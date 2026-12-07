import { useTranslation } from 'react-i18next'
import { rodoResumePdf } from '../assets/history'
import { careerEntries, type CareerRole } from '../data/career'
import { usePageTitle } from '../hooks/useDocumentTitle'
import { Hyperlink } from '../utils/utils'
import posthog from '../posthog'

const TickIcon = () => (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
		<path
			fillRule="evenodd"
			d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
			clipRule="evenodd"
		/>
	</svg>
)

const CareerRoleBlock = ({ role }: { role: CareerRole }) => {
	const { t } = useTranslation()
	const headingClassName = role.spaced ? 'text-lg font-semibold mt-4' : 'text-lg font-semibold'
	const title = <div className={headingClassName}>{t(`career.positions.${role.positionKey}`)}</div>

	return (
		<>
			{role.titleHref ? <Hyperlink href={role.titleHref}>{title}</Hyperlink> : title}
			{role.organization ? (
				role.organization.href ? (
					<Hyperlink href={role.organization.href} className="text-base-content/60">
						{role.organization.name}
					</Hyperlink>
				) : (
					<div className="text-base-content/60">{role.organization.name}</div>
				)
			) : null}
			{role.showResumeDownload ? (
				<div className="text-base-content/60">
					<a href={rodoResumePdf} download="Rodo_Resume" onClick={() => posthog.capture('resume_downloaded')}>
						👉🏽 / {t('career.currentResume')} /
					</a>
				</div>
			) : null}
		</>
	)
}

const Career = () => {
	const { t } = useTranslation()
	usePageTitle('/career')

	return (
		<div className="container py-8">
			<h1 className="h1 text-center">{t('career.pageTitle')}</h1>

			<ul className="timeline timeline-snap-icon max-md:timeline-compact timeline-vertical">
				{careerEntries.map((entry) => (
					<li key={entry.period}>
						{entry.hasLeadingRule ? <hr /> : null}
						<div className="timeline-middle">
							<TickIcon />
						</div>
						<div className={entry.contentClassName}>
							<time className="font-mono italic">{entry.period}</time>
							{entry.roles.map((role, index) => (
								<CareerRoleBlock key={`${entry.period}-${role.positionKey}-${index}`} role={role} />
							))}
						</div>
						{entry.hasTrailingRule ? <hr /> : null}
					</li>
				))}
			</ul>
		</div>
	)
}

export default Career
