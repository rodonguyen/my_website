import { type AnchorHTMLAttributes } from 'react'
import { ensureSafeRel, sanitizeHref } from './safeUrl'

export const DEFAULT_WINDOW_TITLE = 'Rodo'

const PAGE_TITLES: Readonly<Record<string, string>> = {
	'/': 'Rodo',
	'/apps': 'Projects',
	'/list100': 'List 100',
	'/apps/timeihaveleft': 'Time I Have Left',
	'/visitors': 'MapMyVisitors',
	'/privacy': 'Privacy',
	'/ickg26': 'ICKG 2026'
}

export const Hyperlink = ({
	href,
	target = '_blank',
	rel = 'noopener noreferrer',
	...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) => {
	const safeHref = sanitizeHref(href)
	const safeRel = ensureSafeRel(target, rel)

	return <a href={safeHref} target={target} rel={safeRel} {...props} />
}

export const getWindowTitle = (path: string): string => PAGE_TITLES[path] ?? DEFAULT_WINDOW_TITLE

export const changeWindowTitle = (path: string) => {
	document.title = getWindowTitle(path)
}

export const formatMonth = (isoDate: string, locale: string): string => {
	const date = new Date(isoDate)
	if (Number.isNaN(date.getTime())) return isoDate
	return date.toLocaleDateString(locale, { month: 'short', year: 'numeric' })
}
