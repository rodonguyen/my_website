import React from 'react'
import { FaLinkedin, FaInstagram, FaEnvelope, FaYoutube, FaXTwitter, FaGithub } from 'react-icons/fa6'
import { BsSubstack } from 'react-icons/bs'
import posthog from '../posthog'
import {
	EMAIL_ADDRESS,
	EMAIL_HREF,
	GITHUB_HREF,
	INSTAGRAM_HREF,
	LINKEDIN_HREF,
	SUBSTACK_HREF,
	X_HREF,
	YOUTUBE_HREF
} from '../data/links'

export { EMAIL_ADDRESS, EMAIL_HREF, GITHUB_HREF, INSTAGRAM_HREF, LINKEDIN_HREF, SUBSTACK_HREF, X_HREF, YOUTUBE_HREF }

export type SocialLink = {
	href: string
	label: string
	Icon: React.ComponentType<{ 'aria-hidden'?: boolean }>
	external?: boolean
}

export const socialLinks: readonly SocialLink[] = [
	{ href: X_HREF, label: 'X', Icon: FaXTwitter },
	{ href: SUBSTACK_HREF, label: 'Substack', Icon: BsSubstack },
	{ href: INSTAGRAM_HREF, label: 'Instagram', Icon: FaInstagram },
	{ href: GITHUB_HREF, label: 'GitHub', Icon: FaGithub },
	{ href: LINKEDIN_HREF, label: 'LinkedIn', Icon: FaLinkedin },
	{ href: YOUTUBE_HREF, label: 'YouTube', Icon: FaYoutube },
	{ href: EMAIL_HREF, label: 'Email', Icon: FaEnvelope, external: false }
]

const defaultIconClass =
	'text-2xl hover:text-rose-500 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'

const SocialIcons: React.FC<{ className?: string }> = ({ className }) => {
	const socialIconClass = className ?? defaultIconClass
	return (
		<>
			{socialLinks.map(({ href, label, Icon, external = true }) => (
				<a
					key={label}
					href={href}
					aria-label={label}
					className={socialIconClass}
					onClick={() => posthog.capture('social_link_opened', { platform: label.toLowerCase() })}
					{...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
				>
					<Icon aria-hidden />
				</a>
			))}
			{/* TikTok paused
			<a href="https://www.tiktok.com/@rodo.podcast" target="_blank" rel="noopener noreferrer" className={socialIconClass}>
				<FaTiktok />
			</a>
			*/}
			{/* Threads paused
			<a href="https://threads.net/rodo.nguyen" target="_blank" rel="noopener noreferrer" className={socialIconClass}>
				<FaThreads />
			</a>
			*/}
		</>
	)
}

export default SocialIcons
