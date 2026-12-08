import { useEffect, useRef } from 'react'
import { DARK_SCHEME_QUERY } from '../../utils/theme'
import { type Vec2 } from './flowField'
import { computeFilamentAlpha, stepFilament, syncFilamentPool, type Filament } from './filamentSimulation'
import { drawFadingStroke, paintStaticWash } from './inkCanvas'

const MAX_DPR = 1.75
const MAX_FRAME_DELTA_MS = 32
const BASE_FRAME_MS = 16.67
const DEFAULT_INK = '#3a342e'
const BLUE_INK = 'rgba(70, 96, 118, 1)'

function readCssColor(name: string, fallback: string): string {
	const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
	return value || fallback
}

const InkFlowAtmosphere = () => {
	const canvasRef = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas) return
		const ctx = canvas.getContext('2d', { alpha: true })
		if (!ctx) return

		let width = 0
		let height = 0
		let raf = 0
		let running = false
		let time = 0
		let last = performance.now()
		const filaments: Filament[] = []
		let cursor: Vec2 | null = null
		let ink = readCssColor('--ink', DEFAULT_INK)

		const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
		let reduced = reducedMotionQuery.matches

		const paint = (advance: boolean, now: number) => {
			let stepScale = 1
			if (advance) {
				const dt = Math.min(MAX_FRAME_DELTA_MS, now - last)
				last = now
				time += dt / 1000
				stepScale = dt / BASE_FRAME_MS
			}
			ctx.clearRect(0, 0, width, height)

			for (const fil of filaments) {
				if (advance) {
					stepFilament(fil, width, height, time, stepScale, cursor)
				}
				const alpha = computeFilamentAlpha(fil)
				const color = fil.blue ? BLUE_INK : ink
				drawFadingStroke(ctx, fil.pts, color, fil.width, alpha)
			}
		}

		const frame = (now: number) => {
			if (!running) return
			paint(true, now)
			raf = requestAnimationFrame(frame)
		}

		const startLoop = () => {
			if (running || reduced || document.hidden) return
			running = true
			last = performance.now()
			raf = requestAnimationFrame(frame)
		}

		const stopLoop = () => {
			running = false
			cancelAnimationFrame(raf)
		}

		const resize = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
			width = window.innerWidth
			height = window.innerHeight
			canvas.width = Math.floor(width * dpr)
			canvas.height = Math.floor(height * dpr)
			canvas.style.width = `${width}px`
			canvas.style.height = `${height}px`
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
			syncFilamentPool(filaments, width, height, time)

			if (reduced) paintStaticWash(ctx, width, height, ink)
			else paint(false, performance.now())
		}

		const onPointer = (event: PointerEvent) => {
			cursor = { x: event.clientX, y: event.clientY }
		}

		const onPointerLeave = () => {
			cursor = null
		}

		const onVisibility = () => {
			if (document.hidden) stopLoop()
			else startLoop()
		}

		const onReducedMotionChange = (event: MediaQueryListEvent) => {
			reduced = event.matches
			if (reduced) {
				stopLoop()
				paintStaticWash(ctx, width, height, ink)
			} else {
				startLoop()
			}
		}

		const onThemeChange = () => {
			ink = readCssColor('--ink', DEFAULT_INK)
			if (reduced) paintStaticWash(ctx, width, height, ink)
		}

		const schemeQuery = window.matchMedia(DARK_SCHEME_QUERY)
		const themeObserver = new MutationObserver(onThemeChange)

		resize()
		window.addEventListener('resize', resize)
		schemeQuery.addEventListener('change', onThemeChange)
		reducedMotionQuery.addEventListener('change', onReducedMotionChange)
		themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
		window.addEventListener('pointermove', onPointer, { passive: true })
		document.addEventListener('pointerleave', onPointerLeave)
		document.addEventListener('visibilitychange', onVisibility)

		startLoop()

		return () => {
			stopLoop()
			window.removeEventListener('resize', resize)
			schemeQuery.removeEventListener('change', onThemeChange)
			reducedMotionQuery.removeEventListener('change', onReducedMotionChange)
			themeObserver.disconnect()
			window.removeEventListener('pointermove', onPointer)
			document.removeEventListener('pointerleave', onPointerLeave)
			document.removeEventListener('visibilitychange', onVisibility)
		}
	}, [])

	return <canvas ref={canvasRef} className="ink-flow-atmosphere" aria-hidden="true" />
}

export default InkFlowAtmosphere
