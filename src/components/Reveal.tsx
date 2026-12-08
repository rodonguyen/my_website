import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'

type RevealGroupProps = {
	as?: 'div' | 'section' | 'header'
	className?: string
	children: ReactNode
}

type RevealWordStyle = CSSProperties & {
	'--i': number
}

/**
 * Plays the staggered reveal for every `.reveal` element inside once the group scrolls into view.
 * Units without an explicit `--i` are numbered in document order, so a heading and its items
 * stagger as one sequence. The animation itself lives in reveal.css.
 */
export const RevealGroup = ({ as: Tag = 'div', className, children }: RevealGroupProps) => {
	const [container, setContainer] = useState<HTMLElement | null>(null)

	useEffect(() => {
		if (!container) return

		let next = 0
		container.querySelectorAll<HTMLElement>('.reveal').forEach((unit) => {
			if (!unit.style.getPropertyValue('--i')) unit.style.setProperty('--i', String(next))
			next += 1
		})

		const show = () => container.setAttribute('data-revealed', '')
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
		observer.observe(container)
		return () => observer.disconnect()
	}, [container])

	return (
		<Tag ref={setContainer} className={`reveal-group${className ? ` ${className}` : ''}`}>
			{children}
		</Tag>
	)
}

/** A word that takes part in a reveal at a fixed position in the sequence. */
export const RevealWord = ({ index, children }: { index: number; children: ReactNode }) => {
	const style: RevealWordStyle = { '--i': index }
	return (
		<span className="reveal reveal--word" style={style}>
			{children}
		</span>
	)
}
