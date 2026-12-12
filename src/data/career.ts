import { YOUTUBE_HREF } from './links'

export type CareerPositionKey =
	| 'devEngineer'
	| 'contentCreator'
	| 'softwareEngineer'
	| 'sessionalStaff'
	| 'youtuber'
	| 'vacationResearcher'
	| 'swIntern'
	| 'hiqConcierge'
	| 'secretary'
	| 'internationalOfficer'
	| 'frontOfHouse'
	| 'kitchenhand'

export type CareerRole = {
	positionKey: CareerPositionKey
	organization?: {
		name: string
		href?: string
	}
	/** Wraps the position heading itself in an external link (e.g. YouTube). */
	titleHref?: string
	showResumeDownload?: boolean
	/** Adds top margin before the role heading (used for subsequent roles and 2019–2020). */
	spaced?: boolean
}

export type CareerEntry = {
	period: string
	side: 'start' | 'end'
	contentClassName: string
	hasLeadingRule: boolean
	hasTrailingRule: boolean
	roles: readonly CareerRole[]
}

export const careerEntries: readonly CareerEntry[] = [
	{
		period: '2025 - now',
		side: 'end',
		contentClassName: 'timeline-end mb-10 md:text-start',
		hasLeadingRule: false,
		hasTrailingRule: true,
		roles: [
			{
				positionKey: 'devEngineer',
				organization: { name: 'Griffith University', href: 'https://www.griffith.edu.au/' },
				showResumeDownload: true
			},
			{
				positionKey: 'contentCreator',
				titleHref: YOUTUBE_HREF,
				spaced: true
			}
		]
	},
	{
		period: '2024 - 2025',
		side: 'start',
		contentClassName: 'timeline-start mb-10 md:text-end',
		hasLeadingRule: false,
		hasTrailingRule: true,
		roles: [
			{
				positionKey: 'softwareEngineer',
				organization: { name: 'Codify', href: 'https://codify.com/' }
			},
			{
				positionKey: 'sessionalStaff',
				organization: { name: 'QUT', href: 'https://www.qut.edu.au/' },
				spaced: true
			},
			{
				positionKey: 'youtuber',
				titleHref: YOUTUBE_HREF,
				spaced: true
			}
		]
	},
	{
		period: '2023',
		side: 'end',
		contentClassName: 'timeline-end md:mb-10',
		hasLeadingRule: true,
		hasTrailingRule: true,
		roles: [
			{
				positionKey: 'softwareEngineer',
				organization: { name: 'DLTX Labs' }
			},
			{
				positionKey: 'sessionalStaff',
				organization: { name: 'QUT', href: 'https://www.qut.edu.au/' },
				spaced: true
			}
		]
	},
	{
		period: '2022',
		side: 'start',
		contentClassName: 'timeline-start mb-10 md:text-end',
		hasLeadingRule: true,
		hasTrailingRule: true,
		roles: [
			{
				positionKey: 'vacationResearcher',
				organization: {
					name: "CSIRO's Data61",
					href: 'https://www.csiro.au/en/about/people/Business-units/Data61'
				}
			},
			{
				positionKey: 'swIntern',
				organization: { name: 'S23M', href: 'https://s23m.com/' },
				spaced: true
			}
		]
	},
	{
		period: '2021',
		side: 'end',
		contentClassName: 'timeline-end md:mb-10',
		hasLeadingRule: true,
		hasTrailingRule: true,
		roles: [
			{
				positionKey: 'vacationResearcher',
				organization: { name: 'QUT', href: 'https://www.qut.edu.au/' }
			},
			{
				positionKey: 'hiqConcierge',
				organization: { name: 'QUT', href: 'https://www.qut.edu.au/' },
				spaced: true
			},
			{
				positionKey: 'vacationResearcher',
				organization: { name: 'QUT', href: 'https://www.qut.edu.au/' },
				spaced: true
			},
			{
				positionKey: 'secretary',
				organization: {
					name: 'VietQ - QUT Vietnamese Students Association',
					href: 'https://www.facebook.com/vietqbrisbane/'
				},
				spaced: true
			},
			{
				positionKey: 'internationalOfficer',
				organization: { name: 'QUT Guild', href: 'https://www.qutguild.com/' },
				spaced: true
			}
		]
	},
	{
		period: '2019 - 2020',
		side: 'start',
		contentClassName: 'timeline-start mb-10 md:text-end',
		hasLeadingRule: true,
		hasTrailingRule: false,
		roles: [
			{
				positionKey: 'frontOfHouse',
				organization: { name: 'KFC', href: 'https://www.kfc.com.au/' },
				spaced: true
			},
			{
				positionKey: 'kitchenhand',
				organization: { name: 'Hundred Acres Bar' },
				spaced: true
			}
		]
	}
]
