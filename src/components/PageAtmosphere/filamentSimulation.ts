import { advectPoint, filamentCount, gutterSpawnX, type Vec2 } from './flowField'

export type Filament = {
	pts: Vec2[]
	speed: number
	maxLen: number
	life: number
	maxLife: number
	hold: number
	blue: boolean
	width: number
}

const OFFSCREEN_MARGIN = 40
const INITIAL_GROWN_RATIO = 0.38

export function spawnFilament(
	width: number,
	height: number,
	time = 0,
	grown = 0,
	random: () => number = Math.random
): Filament {
	const fil: Filament = {
		pts: [{ x: gutterSpawnX(width, random), y: random() * height }],
		speed: 0.4 + random() * 0.26,
		maxLen: 144 + Math.floor(random() * 96),
		life: 0,
		maxLife: 624 + random() * 336,
		hold: grown > 0 ? 0 : 20 + Math.floor(random() * 240),
		blue: random() < 0.18,
		width: 0.45 + random() * 0.75
	}

	let head = fil.pts[0]
	const steps = Math.min(grown, fil.maxLen - 1)
	for (let i = 0; i < steps; i += 1) {
		head = advectPoint(head.x, head.y, time, fil.speed, null)
		fil.pts.push(head)
	}

	return fil
}

export function syncFilamentPool(
	filaments: Filament[],
	width: number,
	height: number,
	time: number,
	random: () => number = Math.random
): void {
	const target = filamentCount(width)
	if (filaments.length > target) filaments.length = target
	while (filaments.length < target) {
		const index = filaments.length
		const alreadyHere = index < Math.floor(target * INITIAL_GROWN_RATIO)
		const grown = alreadyHere ? 56 + Math.floor(random() * 90) : 0
		filaments.push(spawnFilament(width, height, time, grown, random))
	}
}

export function stepFilament(
	fil: Filament,
	width: number,
	height: number,
	time: number,
	stepScale: number,
	cursor: Vec2 | null,
	random: () => number = Math.random
): void {
	if (fil.hold > 0) {
		fil.hold -= 1
		return
	}

	const head = fil.pts[fil.pts.length - 1]
	const next = advectPoint(head.x, head.y, time, fil.speed * stepScale, cursor)
	fil.pts.push(next)
	fil.life += 1

	const aged = fil.life / fil.maxLife
	let drop = Math.max(0, fil.pts.length - fil.maxLen)
	if (aged > 0.58) drop += 1
	if (aged > 0.74) drop += 1
	if (aged > 0.86) drop += 1
	if (drop > 0) fil.pts.splice(0, Math.min(drop, fil.pts.length - 1))

	const isOffscreenOrExpired =
		next.x < -OFFSCREEN_MARGIN ||
		next.x > width + OFFSCREEN_MARGIN ||
		next.y < -OFFSCREEN_MARGIN ||
		next.y > height + OFFSCREEN_MARGIN ||
		fil.life > fil.maxLife ||
		fil.pts.length < 2

	if (isOffscreenOrExpired) {
		Object.assign(fil, spawnFilament(width, height, time, 0, random))
	}
}

export function computeFilamentAlpha(fil: Filament): number {
	const faded = fil.life / fil.maxLife
	const growIn = Math.min(1, Math.max(0, fil.pts.length - 1) / Math.max(12, fil.maxLen * 0.4))
	const fadeOut = faded < 0.48 ? 1 : Math.max(0, 1 - (faded - 0.48) / 0.52)
	return 0.28 * fadeOut * (0.15 + 0.85 * growIn)
}
