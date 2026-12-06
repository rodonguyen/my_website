import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

type RevealGroupProps = {
	as?: 'div' | 'section' | 'header'
	className?: string
	children: ReactNode
}

/**
 * Plays the staggered reveal for every `.reveal` element inside once the group scrolls into view.
 * Units without an explicit `--i` are numbered in document order, so a heading and its items
 * stagger as one sequence. The animation itself lives in index.css.
 */
export const RevealGroup = ({ as: Tag = 'div', className, children }: RevealGroupProps) => {
	const ref = useRef<HTMLElement>(null)

	useEffect(() => {
		const el = ref.current
		if (!el) return

		let next = 0
		el.querySelectorAll<HTMLElement>('.reveal').forEach((unit) => {
			if (!unit.style.getPropertyValue('--i')) unit.style.setProperty('--i', String(next))
			next += 1
		})

		const show = () => el.setAttribute('data-revealed', '')
		if (!('IntersectionObserver' in window)) {
			show()
			return
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					show()
					observer.disconnect()
				}
			},
			{ rootMargin: '0px 0px -10% 0px' }
		)
		observer.observe(el)
		return () => observer.disconnect()
	}, [])

	return (
		// The ref type is shared by the three allowed tags.
		<Tag ref={ref as React.RefObject<HTMLDivElement>} className={`reveal-group${className ? ` ${className}` : ''}`}>
			{children}
		</Tag>
	)
}

/** A word that takes part in a reveal at a fixed position in the sequence. */
export const RevealWord = ({ index, children }: { index: number; children: ReactNode }) => (
	<span className="reveal reveal--word" style={{ '--i': index } as CSSProperties}>
		{children}
	</span>
)
