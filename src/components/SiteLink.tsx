import { type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Hyperlink } from '../utils/utils'

type CommonProps = {
	className?: string
	onClick?: () => void
	tabIndex?: number
	'aria-hidden'?: boolean | 'true' | 'false'
	title?: string
	children?: ReactNode
}

export type SiteLinkProps = (CommonProps & { to: string; href?: never }) | (CommonProps & { href: string; to?: never })

/** Renders an internal react-router `Link` when `to` is given, or an external `Hyperlink` when `href` is given. */
export const SiteLink = ({ className = 'site-link', children, ...props }: SiteLinkProps) => {
	if ('to' in props && props.to !== undefined) {
		const { to, ...rest } = props
		return (
			<Link to={to} className={className} {...rest}>
				{children}
			</Link>
		)
	}

	const { href, ...rest } = props
	return (
		<Hyperlink href={href} className={className} {...rest}>
			{children}
		</Hyperlink>
	)
}

/** Element factory for react-i18next `<Trans components={...} />` external links. */
export const externalSiteLink = (href: string) => <Hyperlink href={href} className="site-link" />
