import { type ChangeEvent, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import lifebarAnnotationImage from '../assets/apps/TimeIHaveLeft_Lifebar_annotation.jpg'
import lifebarAnnotationImageVn from '../assets/apps/TimeIHaveLeft_Lifebar_annotation_vn.png'
import { usePageTitle } from '../hooks/useDocumentTitle'
import { calculateLifeExpectancyStats, DEFAULT_DOB_ISO, type TimeLeft } from '../utils/lifeExpectancy'
import { Hyperlink } from '../utils/utils'
import posthog from '../posthog'
import './TimeIHaveLeft.css'

type TimeBreakdownProps = {
	heading: string
	time: TimeLeft
	daysLabel: string
	suffix?: string
}

const TimeBreakdown = ({ heading, time, daysLabel, suffix }: TimeBreakdownProps) => {
	const { t } = useTranslation()

	return (
		<p>
			{heading} <br />
			<b>
				~{time.years} {t('timeLeft.years')}
			</b>{' '}
			{t('timeLeft.or')} <br />
			<b>
				~{time.months} {t('timeLeft.months')}
			</b>{' '}
			{t('timeLeft.or')} <br />
			<b>
				~{time.days} {daysLabel}
			</b>
			{suffix ? ` ${suffix}` : null}
		</p>
	)
}

const TimeIHaveLeft = () => {
	const { t, i18n } = useTranslation()
	usePageTitle('/apps/timeihaveleft')

	const [dob, setDob] = useState<Date>(() => new Date(DEFAULT_DOB_ISO))
	const [referenceDate] = useState<Date>(() => new Date())
	const [hasMounted, setHasMounted] = useState(false)

	useEffect(() => {
		setHasMounted(true)
	}, [])

	const stats = useMemo(() => calculateLifeExpectancyStats(dob, referenceDate), [dob, referenceDate])

	const handleDobChange = (event: ChangeEvent<HTMLInputElement>) => {
		const newDob = new Date(event.target.value)
		if (Number.isNaN(newDob.getTime())) return
		posthog.capture('life_expectancy_calculated')
		setDob(newDob)
	}

	const isVietnamese = i18n.language.startsWith('vi')
	const annotationSrc = isVietnamese ? lifebarAnnotationImageVn : lifebarAnnotationImage
	const annotationAlt = isVietnamese ? 'Life bar annotations in Vietnamese' : 'Life bar annotations'

	return (
		<div className="container py-8">
			<h1 className="h1 text-center">{t('timeLeft.pageTitle')}</h1>
			<label htmlFor="dob">{t('timeLeft.dobLabel')}</label>
			<br />
			<div className="flex justify-center">
				<input
					id="dob"
					type="date"
					name="dob"
					className="input input-bordered w-40 my-2"
					title="Select your date of birth"
					min="1900-01-01"
					max="2100-01-01"
					defaultValue={DEFAULT_DOB_ISO}
					onChange={handleDobChange}
					required
				/>
			</div>
			<p>{t('timeLeft.assumption')}</p>
			<TimeBreakdown
				heading={t('timeLeft.timeLeftLabel')}
				time={stats.timeLeft}
				daysLabel={t('timeLeft.days')}
				suffix={stats.isOver100 ? t('timeLeft.notHumanMessage') : undefined}
			/>
			<TimeBreakdown
				heading={t('timeLeft.minusLast10')}
				time={stats.timeLeftMinus10Years}
				daysLabel={t('timeLeft.daysLeft')}
			/>
			<p>{t('timeLeft.newPerspective')}</p>
			<br />
			<p>{t('timeLeft.feelWorse')}</p>

			{/* Progress bar */}
			<div className="w-[80%] mx-auto my-6 rounded-2xl">
				<img
					className="lifebar-annotation rounded-t-xl"
					src={annotationSrc}
					alt={annotationAlt}
					width={1124}
					height={287}
					loading="lazy"
					decoding="async"
				/>
				<div className="bg-[#ffdebf] h-12 rounded-b-xl relative">
					<div
						className="bg-[#4caf50] h-full rounded-bl-xl w-0 transition-all duration-1000"
						id="life-progress"
						style={hasMounted ? { width: `${stats.percentage}%` } : undefined}
					>
						<div className="lifebar-text">{`${stats.percentage}%`}</div>
					</div>
				</div>
			</div>

			<h1>{t('timeLeft.resourcesTitle')}</h1>
			<ul className="list-disc list-inside">
				<li>
					<Hyperlink href="https://youtu.be/gGLxPY3qDYY" className="link">
						{t('timeLeft.resources.worthyLife')}
					</Hyperlink>
				</li>
				<li>
					<Hyperlink href="https://www.youtube.com/shorts/Wa7-n9j_ARM?feature=share" className="link">
						{t('timeLeft.resources.lifeAdvice')}
					</Hyperlink>
				</li>
				<li>{t('timeLeft.resources.healthTip')}</li>
				<li>{t('timeLeft.resources.suggestion')}</li>
			</ul>
		</div>
	)
}

export default TimeIHaveLeft
