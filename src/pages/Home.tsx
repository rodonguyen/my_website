import { Link } from 'react-router-dom'
import { FaCamera, FaInstagram, FaLinkedin, FaXTwitter, FaYoutube } from 'react-icons/fa6'
import type { IconType } from 'react-icons'
import { Trans, useTranslation } from 'react-i18next'
import substackPosts from 'virtual:substack-posts'
import portrait from '../assets/home/portrait.jpg'
import {
	FEATURED_YOUTUBE_VIDEO_ID,
	INSTAGRAM_HREF,
	LLM_AGENTS_HREF,
	LUCIUS_HREF,
	PARKING_HREF,
	SUBSTACK_HREF,
	VINIKEY_HREF,
	YOUTUBE_HREF
} from '../data/links'
import { mediaPosts } from '../data/mediaPosts'
import { selectedWork } from '../data/projects'
import type { MediaPlatform } from '../data/types'
import { usePageTitle } from '../hooks/useDocumentTitle'
import { formatMonth, Hyperlink } from '../utils/utils'
import { externalSiteLink, SiteLink } from '../components/SiteLink'
import posthog from '../posthog'
import { RevealGroup, RevealWord } from '../components/Reveal'

type TilePlatform = MediaPlatform | 'youtube'

const platformIcons: Record<TilePlatform, { Icon: IconType; label: string }> = {
	youtube: { Icon: FaYoutube, label: 'YouTube' },
	linkedin: { Icon: FaLinkedin, label: 'LinkedIn' },
	x: { Icon: FaXTwitter, label: 'X' },
	instagram: { Icon: FaInstagram, label: 'Instagram' },
	photo: { Icon: FaCamera, label: 'Photo' }
}

/** Small corner badge naming where a Rodo Land tile links to. */
const PlatformBadge = ({ platform }: { platform: TilePlatform }) => {
	const { Icon, label } = platformIcons[platform]
	return (
		<span className={`home-photos__badge home-photos__badge--${platform}`} title={label}>
			<Icon aria-hidden="true" />
			<span className="sr-only">{label}</span>
		</span>
	)
}

const Home = () => {
	const { t, i18n } = useTranslation()
	usePageTitle('/')

	const heroName = (
		<>
			<RevealWord index={0}>Rodo</RevealWord>
			<br />
			<RevealWord index={1}>Nguyen</RevealWord>
		</>
	)

	return (
		<div className="home site-w">
			<RevealGroup as="header" className="home-hero">
				<h1 className="home-hero__name">{heroName}</h1>
				<img src={portrait} alt="Rodo, arms crossed" width={900} height={1117} fetchPriority="high" />
				{/* Same name again, clipped to the photo: brand red on the gray backdrop, negated where it crosses the arm. */}
				<div className="home-hero__name home-hero__name--over" aria-hidden="true">
					{heroName}
				</div>
				<div className="home-hero__name home-hero__name--over-dodge" aria-hidden="true">
					{heroName}
				</div>
			</RevealGroup>

			<RevealGroup as="section">
				<p className="reveal">
					<Trans i18nKey="home.intro1" components={{ agentsLink: externalSiteLink(LLM_AGENTS_HREF) }} />
				</p>
				<p className="reveal">
					<Trans i18nKey="home.intro2" components={{ oneLink: <Link to="/ickg26" className="site-link" /> }} />
				</p>
				<p className="reveal">
					<Trans
						i18nKey="home.intro3"
						components={{
							parkingLink: externalSiteLink(PARKING_HREF),
							vinikeyLink: externalSiteLink(VINIKEY_HREF),
							luciusLink: externalSiteLink(LUCIUS_HREF)
						}}
					/>
				</p>
				<p className="reveal">
					<Trans
						i18nKey="home.intro4"
						components={{
							dreamLink: <Link to="/list100" className="site-link" />,
							substackLink: externalSiteLink(SUBSTACK_HREF),
							instaLink: externalSiteLink(INSTAGRAM_HREF),
							youtubeLink: externalSiteLink(YOUTUBE_HREF)
						}}
					/>
				</p>
			</RevealGroup>

			<RevealGroup as="section">
				<h2 className="reveal">{t('home.selectedWork')}</h2>
				<ul>
					{selectedWork.map((item) => {
						const label = t(`home.work.${item.key}`)
						return (
							<li key={item.key} className="reveal">
								{item.to !== undefined ? (
									<SiteLink to={item.to}>{label}</SiteLink>
								) : (
									<SiteLink
										href={item.href}
										onClick={() => posthog.capture('project_opened', { project: item.key, link_type: 'live' })}
									>
										{label}
									</SiteLink>
								)}{' '}
								<span className="soft">— {t(`home.work.${item.key}Note`)}</span>
							</li>
						)
					})}
				</ul>
			</RevealGroup>

			<RevealGroup as="section">
				<h2 className="reveal">{t('home.writing')}</h2>
				<ul>
					{substackPosts.slice(0, 5).map((post) => (
						<li key={post.url} className="reveal">
							<Hyperlink
								href={post.url}
								className="site-link"
								onClick={() => posthog.capture('featured_writing_opened')}
							>
								{post.title}
							</Hyperlink>{' '}
							<span className="soft">— {formatMonth(post.date, i18n.language)}</span>
						</li>
					))}
					<li className="reveal">
						<Hyperlink href={SUBSTACK_HREF} className="site-link soft">
							{t('home.allWriting')} →
						</Hyperlink>
					</li>
				</ul>
			</RevealGroup>

			<RevealGroup as="section">
				<h2 className="reveal">{t('home.rodoLand')}</h2>
				<div className="home-photos">
					<Hyperlink
						href={`https://www.youtube.com/watch?v=${FEATURED_YOUTUBE_VIDEO_ID}`}
						className="home-photos__wide reveal"
						title={t('home.videoTitle')}
						onClick={() => posthog.capture('featured_video_opened')}
					>
						<img
							src={`https://i.ytimg.com/vi/${FEATURED_YOUTUBE_VIDEO_ID}/maxresdefault.jpg`}
							alt={t('home.videoTitle')}
							loading="lazy"
							width={1280}
							height={720}
						/>
						<PlatformBadge platform="youtube" />
					</Hyperlink>
					{mediaPosts.map((post) => (
						<Hyperlink
							key={post.id}
							href={post.href}
							className="reveal"
							title={post.excerpt}
							onClick={() =>
								posthog.capture('featured_media_opened', { media: post.analyticsId, platform: post.platform })
							}
						>
							<img
								src={post.image}
								alt={post.imageAlt}
								loading="lazy"
								width={post.imageWidth}
								height={post.imageHeight}
								style={{ objectPosition: post.objectPosition }}
							/>
							<PlatformBadge platform={post.platform} />
						</Hyperlink>
					))}
				</div>
			</RevealGroup>
		</div>
	)
}

export default Home
