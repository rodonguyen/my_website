import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { changeWindowTitle, Hyperlink } from '../utils/utils'
import { GITHUB_HREF } from '../components/SocialIcons'
import posthog from '../posthog'
import luciusImage from '../assets/apps/lucius.jpg'
import paperImage from '../assets/apps/paper.jpg'
import vinikeyImage from '../assets/apps/vinikey.jpg'
import parkingImage from '../assets/apps/parking.jpg'
import timeIHaveLeftImage from '../assets/apps/timeihaveleft.jpg'
import websiteImage from '../assets/apps/website.jpg'

type ProjectLink = {
	/** Key under apps.links for the label. */
	label: string
	href: string
	/** Internal route: rendered with react-router instead of a new tab. */
	internal?: boolean
}

type Project = {
	key: string
	year?: string
	stack?: string
	image: string
	links: ProjectLink[]
}

type ArchivedProject = {
	key: string
	year: string
	github: string
}

/** Ordered by how much each one says about Rodo, not by date. */
const projects: Project[] = [
	{
		key: 'lucius',
		year: '2025',
		image: luciusImage,
		links: [{ label: 'live', href: 'https://lucius.capital/' }]
	},
	{
		key: 'paper',
		year: '2026',
		image: paperImage,
		links: [
			{ label: 'paper', href: 'https://arxiv.org/abs/2609.08599' },
			{ label: 'slides', href: 'https://github.com/icedpanda/awesome-personalized-graph-memory/tree/main/slides' },
			{ label: 'awesomeList', href: 'https://github.com/icedpanda/awesome-personalized-graph-memory' }
		]
	},
	{
		key: 'vinikey',
		year: '2026',
		stack: 'QML · Quickshell · Shell',
		image: vinikeyImage,
		links: [
			{ label: 'plugin', href: 'https://plugins.omarchy.org/plugin.html?id=rodonguyen.vinikey' },
			{ label: 'github', href: 'https://github.com/rodonguyen/vinikey' }
		]
	},
	{
		key: 'parking',
		year: '2026',
		image: parkingImage,
		links: [{ label: 'live', href: 'https://brisbane-parking-finder.netlify.app/' }]
	},
	{
		key: 'timeIHaveLeft',
		stack: 'React · TypeScript',
		image: timeIHaveLeftImage,
		links: [
			{ label: 'open', href: '/apps/timeihaveleft', internal: true },
			{ label: 'source', href: 'https://github.com/rodonguyen/my_website/blob/master/src/pages/TimeIHaveLeft.tsx' }
		]
	},
	{
		key: 'website',
		year: '2022–',
		image: websiteImage,
		links: [{ label: 'github', href: 'https://github.com/rodonguyen/my_website' }]
	}
]

const archive: ArchivedProject[] = [
	{ key: 'favStop', year: '2025', github: 'https://github.com/rodonguyen/fav-bus-stop' },
	{ key: 'bitTracker', year: '2024', github: 'https://github.com/rodonguyen/bittracker2024' }
]

const track = (project: string, link: string) => posthog.capture('project_opened', { project, link_type: link })

const SideProjects = () => {
	const { t, i18n } = useTranslation()
	changeWindowTitle('/apps')

	const renderLink = (project: string, link: ProjectLink) =>
		link.internal ? (
			<Link key={link.label} to={link.href} className="site-link" onClick={() => track(project, link.label)}>
				{t(`apps.links.${link.label}`)}
			</Link>
		) : (
			<Hyperlink key={link.label} href={link.href} className="site-link" onClick={() => track(project, link.label)}>
				{t(`apps.links.${link.label}`)} ↗
			</Hyperlink>
		)

	return (
		<div className="projects site-w">
			<h1>{t('apps.pageTitle')}</h1>
			<p className="projects-intro">{t('apps.intro')}</p>

			{projects.map((project) => {
				const primary = project.links[0]
				const image = <img src={project.image} alt="" loading="lazy" decoding="async" />
				return (
					<article key={project.key} className="project">
						{primary.internal ? (
							<Link to={primary.href} className="project-shot" tabIndex={-1} aria-hidden="true">
								{image}
							</Link>
						) : (
							<Hyperlink href={primary.href} className="project-shot" tabIndex={-1} aria-hidden="true">
								{image}
							</Hyperlink>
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
						<p className="project-links">{project.links.map((link) => renderLink(project.key, link))}</p>
					</article>
				)
			})}

			<h2 className="projects-archive-title">{t('apps.archive')}</h2>
			<ul>
				{archive.map((item) => (
					<li key={item.key}>
						<Hyperlink href={item.github} className="site-link" onClick={() => track(item.key, 'github')}>
							{t(`apps.projects.${item.key}.title`)}
						</Hyperlink>{' '}
						<span className="soft">
							— {t(`apps.projects.${item.key}.what`)} {item.year}, {t('apps.retired')}
						</span>
					</li>
				))}
			</ul>

			<p className="projects-more">
				<Hyperlink href={GITHUB_HREF} className="site-link" onClick={() => track('github_profile', 'github')}>
					{t('apps.moreOnGithub')} →
				</Hyperlink>
			</p>
		</div>
	)
}

export default SideProjects
