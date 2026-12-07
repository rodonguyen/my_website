import { type AnchorHTMLAttributes } from 'react'

export const DEFAULT_WINDOW_TITLE = 'Rodo'

const PAGE_TITLES: Readonly<Record<string, string>> = {
	'/': 'Rodo',
	'/apps': 'Projects',
	'/list100': 'List 100',
	'/apps/timeihaveleft': 'Time I Have Left',
	'/visitors': 'MapMyVisitors',
	'/ickg26': 'ICKG 2026'
}

export const Hyperlink = ({
	target = '_blank',
	rel = 'noopener noreferrer',
	...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) => <a target={target} rel={rel} {...props} />

export const getWindowTitle = (path: string): string => PAGE_TITLES[path] ?? DEFAULT_WINDOW_TITLE

export const changeWindowTitle = (path: string) => {
	document.title = getWindowTitle(path)
}

export const formatMonth = (isoDate: string, locale: string): string => {
	const date = new Date(isoDate)
	if (Number.isNaN(date.getTime())) return isoDate
	return date.toLocaleDateString(locale, { month: 'short', year: 'numeric' })
}
