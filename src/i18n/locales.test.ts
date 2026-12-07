import en from './locales/en.json'
import vi from './locales/vi.json'
import { careerEntries } from '../data/career'
import { list100Items, wishListKeys } from '../data/list100'
import { archivedProjects, projects, selectedWork } from '../data/projects'

function collectLeafKeys(obj: Record<string, unknown>, prefix = ''): string[] {
	return Object.entries(obj).flatMap(([key, value]) => {
		const fullKey = prefix ? `${prefix}.${key}` : key
		if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
			return collectLeafKeys(value as Record<string, unknown>, fullKey)
		}
		return [fullKey]
	})
}

function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
	return path.split('.').reduce<unknown>((current, segment) => {
		if (current !== null && typeof current === 'object' && segment in current) {
			return (current as Record<string, unknown>)[segment]
		}
		return undefined
	}, obj)
}

describe('i18n locales', () => {
	it('keeps identical translation keys between en and vi', () => {
		const enKeys = collectLeafKeys(en).sort()
		const viKeys = collectLeafKeys(vi).sort()
		expect(viKeys).toEqual(enKeys)
	})

	it('covers all structured data keys in both locales', () => {
		const requiredKeys: string[] = [
			...selectedWork.flatMap((item) => [`home.work.${item.key}`, `home.work.${item.key}Note`]),
			...projects.flatMap((project) => [
				`apps.projects.${project.key}.title`,
				`apps.projects.${project.key}.what`,
				...project.links.map((link) => `apps.links.${link.label}`)
			]),
			...archivedProjects.flatMap((item) => [`apps.projects.${item.key}.title`, `apps.projects.${item.key}.what`]),
			...careerEntries.flatMap((entry) => entry.roles.map((role) => `career.positions.${role.positionKey}`)),
			...list100Items.flatMap((item) => [
				`list100.items.${item.key}`,
				...(item.noteKey ? [`list100.items.${item.noteKey}`] : [])
			]),
			...wishListKeys.map((key) => `list100.wishListItems.${key}`)
		]

		const missingEn = requiredKeys.filter((key) => typeof getNestedValue(en, key) !== 'string')
		const missingVi = requiredKeys.filter((key) => typeof getNestedValue(vi, key) !== 'string')

		expect(missingEn).toEqual([])
		expect(missingVi).toEqual([])
	})
})
