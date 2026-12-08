import type { IconType } from 'react-icons'
import { FaGithub, FaRegComments, FaRegEnvelope, FaRegFilePowerpoint } from 'react-icons/fa6'
import { ALPHAXIV_PAPER_HREF, AWESOME_GRAPH_MEMORY_HREF, EMAIL_ADDRESS, ICKG26_SLIDES_HREF } from '../data/links'
import { usePageTitle } from '../hooks/useDocumentTitle'
import { Hyperlink } from '../utils/utils'
import posthog from '../posthog'

type IckgResource =
	| {
			id: string
			Icon: IconType
			title: string
			description: string
			href: string
			analyticsKey: 'paper' | 'awesome_repo' | 'slides'
	  }
	| {
			id: string
			Icon: IconType
			title: string
			description: string
			href?: never
			analyticsKey?: never
	  }

const ickgResources: readonly IckgResource[] = [
	{
		id: 'paper',
		Icon: FaRegComments,
		title: 'Paper on alphaXiv',
		description: 'Discussion welcomed',
		href: ALPHAXIV_PAPER_HREF,
		analyticsKey: 'paper'
	},
	{
		id: 'awesome_repo',
		Icon: FaGithub,
		title: 'Awesome Personalized Graph Memory',
		description: 'Curated reading list on GitHub',
		href: AWESOME_GRAPH_MEMORY_HREF,
		analyticsKey: 'awesome_repo'
	},
	{
		id: 'slides',
		Icon: FaRegFilePowerpoint,
		title: 'Conference slides',
		description: 'PDF and PPTX on GitHub',
		href: ICKG26_SLIDES_HREF,
		analyticsKey: 'slides'
	},
	{
		id: 'contact',
		Icon: FaRegEnvelope,
		title: 'Reach out to me',
		description: EMAIL_ADDRESS.replace('@', ' at ')
	}
]

const Ickg26 = () => {
	usePageTitle('/ickg26')

	return (
		<div className="container mx-auto max-w-2xl px-4 py-8">
			<h1 className="h1 text-center">ICKG 2026</h1>
			<div className="project-card">
				<ul className="flex flex-col gap-5">
					{ickgResources.map(({ id, Icon, title, description, href, analyticsKey }) => (
						<li key={id} className="flex items-start gap-3">
							<Icon aria-hidden="true" className="mt-1 shrink-0" />
							<div>
								{href ? (
									<Hyperlink
										href={href}
										className="link font-semibold"
										onClick={() => posthog.capture('ickg26_link_opened', { link: analyticsKey })}
									>
										{title}
									</Hyperlink>
								) : (
									<span className="font-semibold">{title}</span>
								)}
								<p className="text-base-content/70">{description}</p>
							</div>
						</li>
					))}
				</ul>
			</div>
		</div>
	)
}

export default Ickg26
