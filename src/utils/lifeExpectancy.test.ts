import {
	ASSUMED_LIFE_EXPECTANCY,
	calculateLifeExpectancyStats,
	calculateRawLifePercentage,
	calculateRemainingTime,
	calculateTotalMonths,
	REDUCED_LIFE_EXPECTANCY
} from './lifeExpectancy'

describe('lifeExpectancy', () => {
	it('calculates total months between two dates', () => {
		expect(calculateTotalMonths(new Date('2081-01-01'), new Date('2026-07-01'))).toBe(654)
		expect(calculateTotalMonths(new Date('2026-01-01'), new Date('2026-01-01'))).toBe(0)
	})

	it('calculates remaining years, months, and days for a given life expectancy', () => {
		const dob = new Date('2001-01-01T00:00:00Z')
		const now = new Date('2026-01-01T00:00:00Z')

		const remaining80 = calculateRemainingTime(dob, now, ASSUMED_LIFE_EXPECTANCY)
		const remaining70 = calculateRemainingTime(dob, now, REDUCED_LIFE_EXPECTANCY)

		expect(remaining80.years).toBe(55)
		expect(remaining80.months).toBe(55 * 12)
		expect(remaining80.days).toBeGreaterThan(55 * 365)

		expect(remaining70.years).toBe(45)
		expect(remaining70.months).toBe(45 * 12)
	})

	it('computes life percentage and flags ages over 100 years (>125% of 80y)', () => {
		const now = new Date('2026-01-01T00:00:00Z')

		const regular = calculateLifeExpectancyStats(new Date('1986-01-01T00:00:00Z'), now)
		expect(regular.percentage).toBe('50.0')
		expect(regular.isOver100).toBe(false)

		const over100 = calculateLifeExpectancyStats(new Date('1920-01-01T00:00:00Z'), now)
		expect(over100.isOver100).toBe(true)
		expect(calculateRawLifePercentage(over100.timeLeft.months)).toBeGreaterThan(125)
	})

	it('clamps percentage at 0.0 for future dates of birth', () => {
		const now = new Date('2026-01-01T00:00:00Z')
		const future = calculateLifeExpectancyStats(new Date('2035-01-01T00:00:00Z'), now)

		expect(future.percentage).toBe('0.0')
		expect(future.isOver100).toBe(false)
	})
})
