import luciusImage from '../assets/apps/lucius.jpg'
import paperImage from '../assets/apps/paper.jpg'
import vinikeyImage from '../assets/apps/vinikey.jpg'
import parkingImage from '../assets/apps/parking.jpg'
import timeIHaveLeftImage from '../assets/apps/timeihaveleft.jpg'
import websiteImage from '../assets/apps/website.jpg'
import {
	AWESOME_GRAPH_MEMORY_HREF,
	BIT_TRACKER_GITHUB_HREF,
	FAV_STOP_GITHUB_HREF,
	ICKG26_SLIDES_HREF,
	LUCIUS_HREF,
	PAPER_HREF,
	PARKING_HREF,
	TIME_LEFT_SOURCE_HREF,
	VINIKEY_GITHUB_HREF,
	VINIKEY_HREF,
	WEBSITE_GITHUB_HREF
} from './links'

export type ProjectLinkLabel = 'live' | 'github' | 'paper' | 'slides' | 'awesomeList' | 'plugin' | 'open' | 'source'

export type ProjectLink = {
	/** Key under apps.links for the label. */
	label: ProjectLinkLabel
	href: string
	/** Internal route: rendered with react-router instead of a new tab. */
	internal?: boolean
}

export type ProjectKey = 'lucius' | 'paper' | 'vinikey' | 'parking' | 'timeIHaveLeft' | 'website'

export type Project = {
	key: ProjectKey
	year?: string
	stack?: string
	image: string
	links: readonly [ProjectLink, ...ProjectLink[]]
}

export type ArchivedProjectKey = 'favStop' | 'bitTracker'

export type ArchivedProject = {
	key: ArchivedProjectKey
	year: string
	github: string
}

export type SelectedWorkKey = 'paper' | 'lucius' | 'parking'

export type SelectedWorkItem =
	| { key: SelectedWorkKey; to: string; href?: never }
	| { key: SelectedWorkKey; href: string; to?: never }

export const selectedWork: readonly SelectedWorkItem[] = [
	{ key: 'paper', to: '/ickg26' },
	{ key: 'lucius', href: LUCIUS_HREF },
	{ key: 'parking', href: PARKING_HREF }
]

/** Ordered by how much each one says about Rodo, not by date. */
export const projects: readonly Project[] = [
	{
		key: 'lucius',
		year: '2025',
		image: luciusImage,
		links: [{ label: 'live', href: LUCIUS_HREF }]
	},
	{
		key: 'paper',
		year: '2026',
		image: paperImage,
		links: [
			{ label: 'paper', href: PAPER_HREF },
			{ label: 'slides', href: ICKG26_SLIDES_HREF },
			{ label: 'awesomeList', href: AWESOME_GRAPH_MEMORY_HREF }
		]
	},
	{
		key: 'vinikey',
		year: '2026',
		stack: 'QML · Quickshell · Shell',
		image: vinikeyImage,
		links: [
			{ label: 'plugin', href: VINIKEY_HREF },
			{ label: 'github', href: VINIKEY_GITHUB_HREF }
		]
	},
	{
		key: 'parking',
		year: '2026',
		image: parkingImage,
		links: [{ label: 'live', href: PARKING_HREF }]
	},
	{
		key: 'timeIHaveLeft',
		stack: 'React · TypeScript',
		image: timeIHaveLeftImage,
		links: [
			{ label: 'open', href: '/apps/timeihaveleft', internal: true },
			{ label: 'source', href: TIME_LEFT_SOURCE_HREF }
		]
	},
	{
		key: 'website',
		year: '2022–',
		image: websiteImage,
		links: [{ label: 'github', href: WEBSITE_GITHUB_HREF }]
	}
]

export const archivedProjects: readonly ArchivedProject[] = [
	{ key: 'favStop', year: '2025', github: FAV_STOP_GITHUB_HREF },
	{ key: 'bitTracker', year: '2024', github: BIT_TRACKER_GITHUB_HREF }
]
