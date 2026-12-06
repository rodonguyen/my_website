import { Link } from 'react-router-dom'
import { FaCamera, FaInstagram, FaLinkedin, FaXTwitter, FaYoutube } from 'react-icons/fa6'
import type { IconType } from 'react-icons'
import { Trans, useTranslation } from 'react-i18next'
import substackPosts from 'virtual:substack-posts'
import portrait from '../assets/home/portrait.jpg'
import { mediaPosts } from '../data/mediaPosts'
import type { MediaPlatform } from '../data/types'
import { changeWindowTitle, Hyperlink } from '../utils/utils'
import { INSTAGRAM_HREF, SUBSTACK_HREF, YOUTUBE_HREF } from '../components/SocialIcons'
import posthog from '../posthog'
import { RevealGroup, RevealWord } from '../components/Reveal'

const LLM_AGENTS_HREF = 'https://lnkd.in/p/ggtihNzi'
const PAPER_HREF = 'https://arxiv.org/abs/2609.08599'
const PARKING_HREF = 'https://brisbane-parking-finder.netlify.app/'
const VINIKEY_HREF = 'https://plugins.omarchy.org/plugin.html?id=rodonguyen.vinikey'
const LUCIUS_HREF = 'https://lucius.capital/'
const YOUTUBE_VIDEO_ID = 'x8ZmhqwKTFY'

const selectedWork = [
	{ key: 'paper', to: '/ickg26' },
	{ key: 'lucius', href: LUCIUS_HREF },
	{ key: 'parking', href: PARKING_HREF }
]

const platformIcons: Record<MediaPlatform | 'youtube', { Icon: IconType; label: string }> = {
	youtube: { Icon: FaYoutube, label: 'YouTube' },
	linkedin: { Icon: FaLinkedin, label: 'LinkedIn' },
	x: { Icon: FaXTwitter, label: 'X' },
	instagram: { Icon: FaInstagram, label: 'Instagram' },
	photo: { Icon: FaCamera, label: 'Photo' }
}

/** Small corner badge naming where a Rodo Land tile links to. */
const PlatformBadge = ({ platform }: { platform: keyof typeof platformIcons }) => {
	const { Icon, label } = platformIcons[platform]
	return (
		<span className={`home-photos__badge home-photos__badge--${platform}`} title={label}>
			<Icon aria-hidden="true" />
			<span className="sr-only">{label}</span>
		</span>
	)
}

const formatMonth = (isoDate: string, locale: string) => {
	const date = new Date(isoDate)
	if (Number.isNaN(date.getTime())) return isoDate
	return date.toLocaleDateString(locale, { month: 'short', year: 'numeric' })
}

const Home = () => {
	const { t, i18n } = useTranslation()
	changeWindowTitle(window.location.pathname)

	const ext = (href: string) => <Hyperlink href={href} className="site-link" />

	return (
		<div className="home site-w">
			<RevealGroup as="header" className="home-hero">
				<h1 className="home-hero__name">
					<RevealWord index={0}>Rodo</RevealWord>
					<br />
					<RevealWord index={1}>Nguyen</RevealWord>
				</h1>
				<img src={portrait} alt="Rodo, arms crossed" width={900} height={1117} fetchPriority="high" />
				{/* Same name again, clipped to the photo, so the part over the photo shows in the accent colour. */}
				<div className="home-hero__name home-hero__name--over" aria-hidden="true">
					<RevealWord index={0}>Rodo</RevealWord>
					<br />
					<RevealWord index={1}>Nguyen</RevealWord>
				</div>
			</RevealGroup>

			<RevealGroup as="section">
				<p className="reveal">
					<Trans i18nKey="home.intro1" components={{ agentsLink: ext(LLM_AGENTS_HREF) }} />
				</p>
				<p className="reveal">
					<Trans i18nKey="home.intro2" components={{ oneLink: ext(PAPER_HREF) }} />
				</p>
				<p className="reveal">
					<Trans
						i18nKey="home.intro3"
						components={{
							parkingLink: ext(PARKING_HREF),
							vinikeyLink: ext(VINIKEY_HREF),
							luciusLink: ext(LUCIUS_HREF)
						}}
					/>
				</p>
				<p className="reveal">
					<Trans
						i18nKey="home.intro4"
						components={{
							dreamLink: <Link to="/list100" className="site-link" />,
							substackLink: ext(SUBSTACK_HREF),
							instaLink: ext(INSTAGRAM_HREF),
							youtubeLink: ext(YOUTUBE_HREF)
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
								{item.to ? (
									<Link to={item.to} className="site-link">
										{label}
									</Link>
								) : (
									<Hyperlink
										href={item.href}
										className="site-link"
										onClick={() => posthog.capture('project_opened', { project: item.key, link_type: 'live' })}
									>
										{label}
									</Hyperlink>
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
						href={`https://www.youtube.com/watch?v=${YOUTUBE_VIDEO_ID}`}
						className="home-photos__wide reveal"
						title={t('home.videoTitle')}
						onClick={() => posthog.capture('featured_video_opened')}
					>
						<img
							src={`https://i.ytimg.com/vi/${YOUTUBE_VIDEO_ID}/maxresdefault.jpg`}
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
