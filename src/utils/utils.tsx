import { type AnchorHTMLAttributes } from 'react'
import { ensureSafeRel, sanitizeHref } from './safeUrl'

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

export const changeWindowTitle = (path: string) => {
	if (path === '/') {
		document.title = 'Rodo'
	} else if (path === '/apps') {
		document.title = 'Projects'
	} else if (path === '/list100') {
		document.title = 'List 100'
	} else if (path === '/apps/timeihaveleft') {
		document.title = 'Time I Have Left'
	} else if (path === '/visitors') {
		document.title = 'MapMyVisitors'
	} else {
		document.title = 'Rodo'
	}
}
