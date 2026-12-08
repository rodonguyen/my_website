import { advectPoint, gutterSpawnX, type Vec2 } from './flowField'

export function drawPolyline(
	ctx: CanvasRenderingContext2D,
	pts: Vec2[],
	color: string,
	width: number,
	alpha: number,
	cap: CanvasLineCap = 'round'
): void {
	if (pts.length < 2) return
	ctx.beginPath()
	ctx.moveTo(pts[0].x, pts[0].y)
	for (let i = 1; i < pts.length; i += 1) {
		const prev = pts[i - 1]
		const cur = pts[i]
		const mx = (prev.x + cur.x) / 2
		const my = (prev.y + cur.y) / 2
		ctx.quadraticCurveTo(prev.x, prev.y, mx, my)
	}
	const last = pts[pts.length - 1]
	ctx.lineTo(last.x, last.y)
	ctx.strokeStyle = color
	ctx.globalAlpha = alpha
	ctx.lineWidth = width
	ctx.lineCap = cap
	ctx.lineJoin = 'round'
	ctx.stroke()
	ctx.globalAlpha = 1
}

/** Head stays inked; tail drops off on a steep curve so it does not crawl as a solid worm. */
export function drawFadingStroke(
	ctx: CanvasRenderingContext2D,
	pts: Vec2[],
	color: string,
	width: number,
	alpha: number
): void {
	const n = pts.length
	if (n < 2) return
	const pieces = Math.min(7, n - 1)
	for (let s = 0; s < pieces; s += 1) {
		const i0 = Math.floor((s / pieces) * (n - 1))
		const i1 = Math.max(i0 + 1, Math.ceil(((s + 1) / pieces) * (n - 1)))
		const along = (s + 0.9) / pieces
		const fade = along ** 1.45
		if (fade * alpha < 0.012) continue
		const cap: CanvasLineCap = s === 0 || s === pieces - 1 ? 'round' : 'butt'
		drawPolyline(ctx, pts.slice(i0, i1 + 1), color, width * (0.5 + 0.5 * along), alpha * fade, cap)
	}
}

export function paintStaticWash(ctx: CanvasRenderingContext2D, width: number, height: number, ink: string): void {
	ctx.clearRect(0, 0, width, height)

	const frozen = 7
	for (let i = 0; i < frozen; i += 1) {
		let x = gutterSpawnX(width, () => ((i * 17 + 3) % 97) / 97)
		let y = (((i * 53 + 11) % 89) / 89) * height
		const pts: Vec2[] = [{ x, y }]
		for (let s = 0; s < 42; s += 1) {
			const next = advectPoint(x, y, 8 + i, 1.15, null)
			x = next.x
			y = next.y
			pts.push({ x, y })
		}
		drawFadingStroke(ctx, pts, ink, 0.7, 0.2)
	}
}
