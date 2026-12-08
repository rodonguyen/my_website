export const ASSUMED_LIFE_EXPECTANCY = 80
export const REDUCED_LIFE_EXPECTANCY = ASSUMED_LIFE_EXPECTANCY - 10
export const DEFAULT_DOB_ISO = '2001-01-01'

const MS_PER_DAY = 1000 * 60 * 60 * 24
const MONTHS_PER_YEAR = 12
const NOT_HUMAN_PERCENTAGE_THRESHOLD = 125

export type TimeLeft = {
	years: number
	months: number
	days: number
}

export type LifeExpectancyStats = {
	timeLeft: TimeLeft
	timeLeftMinus10Years: TimeLeft
	percentage: string
	isOver100: boolean
}

export function calculateTotalMonths(targetDate: Date, referenceDate: Date): number {
	return (
		(targetDate.getFullYear() - referenceDate.getFullYear()) * MONTHS_PER_YEAR +
		(targetDate.getMonth() - referenceDate.getMonth())
	)
}

export function calculateRemainingTime(dob: Date, referenceDate: Date, lifeExpectancy: number): TimeLeft {
	const years = lifeExpectancy - (referenceDate.getFullYear() - dob.getFullYear())

	const endDate = new Date(dob)
	endDate.setFullYear(dob.getFullYear() + lifeExpectancy)

	const months = calculateTotalMonths(endDate, referenceDate)
	const days = Math.floor((endDate.getTime() - referenceDate.getTime()) / MS_PER_DAY)

	return { years, months, days }
}

export function calculateRawLifePercentage(monthsLeft: number, lifeExpectancy = ASSUMED_LIFE_EXPECTANCY): number {
	return (1 - monthsLeft / (lifeExpectancy * MONTHS_PER_YEAR)) * 100
}

export function calculateLifeExpectancyStats(dob: Date, referenceDate: Date): LifeExpectancyStats {
	const timeLeft = calculateRemainingTime(dob, referenceDate, ASSUMED_LIFE_EXPECTANCY)
	const timeLeftMinus10Years = calculateRemainingTime(dob, referenceDate, REDUCED_LIFE_EXPECTANCY)
	const rawPercentage = calculateRawLifePercentage(timeLeft.months, ASSUMED_LIFE_EXPECTANCY)

	return {
		timeLeft,
		timeLeftMinus10Years,
		percentage: Math.max(0, rawPercentage).toFixed(1),
		isOver100: rawPercentage > NOT_HUMAN_PERCENTAGE_THRESHOLD
	}
}
