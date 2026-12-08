import {
	computeFilamentAlpha,
	spawnFilament,
	stepFilament,
	syncFilamentPool,
	type Filament
} from './filamentSimulation'
import { filamentCount } from './flowField'

const constantRandom =
	(value = 0.5) =>
	() =>
		value

describe('filamentSimulation', () => {
	it('spawns a pre-grown filament with zero hold delay', () => {
		const fil = spawnFilament(1280, 800, 1, 25, constantRandom(0.5))

		expect(fil.hold).toBe(0)
		expect(fil.pts).toHaveLength(26)
		expect(fil.life).toBe(0)
	})

	it('spawns a fresh filament with a hold delay when grown is 0', () => {
		const fil = spawnFilament(1280, 800, 0, 0, constantRandom(0.5))

		expect(fil.hold).toBeGreaterThan(0)
		expect(fil.pts).toHaveLength(1)
	})

	it('scales the filament pool up and down to match viewport target', () => {
		const pool: Filament[] = []
		syncFilamentPool(pool, 1280, 800, 0, constantRandom(0.5))
		expect(pool).toHaveLength(filamentCount(1280))

		syncFilamentPool(pool, 390, 800, 0, constantRandom(0.5))
		expect(pool).toHaveLength(filamentCount(390))
	})

	it('counts down hold before advecting, and recycles offscreen filaments', () => {
		const fil = spawnFilament(1280, 800, 0, 0, constantRandom(0.5))
		const initialHold = fil.hold

		stepFilament(fil, 1280, 800, 0, 1, null, constantRandom(0.5))
		expect(fil.hold).toBe(initialHold - 1)
		expect(fil.pts).toHaveLength(1)

		fil.hold = 0
		stepFilament(fil, 1280, 800, 0, 1, null, constantRandom(0.5))
		expect(fil.pts).toHaveLength(2)
		expect(fil.life).toBe(1)

		// Move head far outside bounds to trigger recycle.
		fil.pts.push({ x: -500, y: -500 })
		stepFilament(fil, 1280, 800, 1, 1, null, constantRandom(0.5))
		expect(fil.life).toBe(0)
		expect(fil.pts).toHaveLength(1)
	})

	it('keeps computed filament alpha bounded between 0 and 0.28', () => {
		const fil = spawnFilament(1280, 800, 0, 60, constantRandom(0.5))
		const earlyAlpha = computeFilamentAlpha(fil)

		fil.life = fil.maxLife
		const endAlpha = computeFilamentAlpha(fil)

		expect(earlyAlpha).toBeGreaterThan(0)
		expect(earlyAlpha).toBeLessThanOrEqual(0.28)
		expect(endAlpha).toBe(0)
	})
})
