import { useTranslation } from 'react-i18next'
import { SiteLink } from '../components/SiteLink'
import { GITHUB_HREF } from '../data/links'
import { archivedProjects, projects, type ProjectLink } from '../data/projects'
import { usePageTitle } from '../hooks/useDocumentTitle'
import { Hyperlink } from '../utils/utils'
import posthog from '../posthog'

const trackProjectOpen = (project: string, link: string) =>
	posthog.capture('project_opened', { project, link_type: link })

const SideProjects = () => {
	const { t, i18n } = useTranslation()
	usePageTitle('/apps')

	const renderProjectLink = (projectKey: string, link: ProjectLink) => {
		const label = t(`apps.links.${link.label}`)
		const onClick = () => trackProjectOpen(projectKey, link.label)
		return link.internal ? (
			<SiteLink key={link.label} to={link.href} onClick={onClick}>
				{label}
			</SiteLink>
		) : (
			<SiteLink key={link.label} href={link.href} onClick={onClick}>
				{label} ↗
			</SiteLink>
		)
	}

	return (
		<div className="projects site-w">
			<h1>{t('apps.pageTitle')}</h1>
			<p className="projects-intro">{t('apps.intro')}</p>

			{projects.map((project) => {
				const primary = project.links[0]
				const image = <img src={project.image} alt="" loading="lazy" decoding="async" />
				const shotProps = { className: 'project-shot', tabIndex: -1, 'aria-hidden': true as const }
				return (
					<article key={project.key} className="project">
						{primary.internal ? (
							<SiteLink to={primary.href} {...shotProps}>
								{image}
							</SiteLink>
						) : (
							<SiteLink href={primary.href} {...shotProps}>
								{image}
							</SiteLink>
						)}
						<h2>
							{t(`apps.projects.${project.key}.title`)}
							{project.year ? <span className="soft"> {project.year}</span> : null}
						</h2>
						<p>{t(`apps.projects.${project.key}.what`)}</p>
						{i18n.exists(`apps.projects.${project.key}.result`) ? (
							<p className="soft">{t(`apps.projects.${project.key}.result`)}</p>
						) : null}
						{project.stack ? <p className="project-stack">{project.stack}</p> : null}
						<p className="project-links">{project.links.map((link) => renderProjectLink(project.key, link))}</p>
					</article>
				)
			})}

			<h2 className="projects-archive-title">{t('apps.archive')}</h2>
			<ul>
				{archivedProjects.map((item) => (
					<li key={item.key}>
						<Hyperlink href={item.github} className="site-link" onClick={() => trackProjectOpen(item.key, 'github')}>
							{t(`apps.projects.${item.key}.title`)}
						</Hyperlink>{' '}
						<span className="soft">
							— {t(`apps.projects.${item.key}.what`)} {item.year}, {t('apps.retired')}
						</span>
					</li>
				))}
			</ul>

			<p className="projects-more">
				<Hyperlink
					href={GITHUB_HREF}
					className="site-link"
					onClick={() => trackProjectOpen('github_profile', 'github')}
				>
					{t('apps.moreOnGithub')} →
				</Hyperlink>
			</p>
		</div>
	)
}

export default SideProjects
