import { sanitizeHttpUrl } from '../utils/safeUrl'
import type { PostPreview } from './types'

const DEFAULT_LIMIT = 4
const MAX_LIMIT = 50
const EXCERPT_LENGTH = 160
const MAX_FEED_LENGTH = 2 * 1024 * 1024 // 2 MiB

const NAMED_ENTITIES: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	ndash: '–',
	mdash: '—',
	rsquo: "'",
	lsquo: "'",
	rdquo: '"',
	ldquo: '"',
	hellip: '…'
}

// Bounded quantifiers prevent excessive backtracking on malformed entity strings.
const ENTITY_RE = /&(?:#(\d{1,7})|#x([0-9a-fA-F]{1,6})|([a-zA-Z]{2,12}));/g

function decodeCodePoint(codePoint: number): string {
	if (
		!Number.isInteger(codePoint) ||
		codePoint <= 0 ||
		codePoint > 0x10ffff ||
		(codePoint >= 0xd800 && codePoint <= 0xdfff)
	) {
		return ''
	}
	if (codePoint < 0x20 && codePoint !== 0x09 && codePoint !== 0x0a && codePoint !== 0x0d) {
		return ''
	}
	if (codePoint === 0x7f) return ''
	return String.fromCodePoint(codePoint)
}

function decodeEntities(text: string): string {
	return text.replace(ENTITY_RE, (match, dec?: string, hex?: string, named?: string) => {
		if (dec !== undefined) {
			return decodeCodePoint(Number.parseInt(dec, 10))
		}
		if (hex !== undefined) {
			return decodeCodePoint(Number.parseInt(hex, 16))
		}
		if (named !== undefined) {
			return NAMED_ENTITIES[named.toLowerCase()] ?? match
		}
		return match
	})
}

function unwrapCdata(raw: string): string {
	const trimmed = raw.trim()
	if (!trimmed.startsWith('<![CDATA[')) return trimmed
	const end = trimmed.indexOf(']]>', 9)
	if (end === -1) return trimmed.slice(9).trim()
	return trimmed.slice(9, end).trim()
}

const SKIP_BLOCK_TAGS = ['script', 'style'] as const

function findBlockTagEnd(input: string, lower: string, open: number, close: number): number | null {
	for (const tag of SKIP_BLOCK_TAGS) {
		const prefix = lower.slice(open + 1, Math.min(close, open + 1 + tag.length + 1))
		if (prefix === tag || (prefix.startsWith(tag) && /[\s/]/.test(prefix[tag.length]))) {
			const closeToken = `</${tag}`
			const endTag = lower.indexOf(closeToken, close + 1)
			if (endTag === -1) return input.length
			const endClose = input.indexOf('>', endTag + closeToken.length)
			return endClose === -1 ? input.length : endClose + 1
		}
	}
	return null
}

function stripTagsLinear(input: string): string {
	const lower = input.toLowerCase()
	let out = ''
	let i = 0
	const len = input.length

	while (i < len) {
		const open = input.indexOf('<', i)
		if (open === -1) {
			out += input.slice(i)
			break
		}
		out += input.slice(i, open)
		const close = input.indexOf('>', open + 1)
		if (close === -1) {
			break
		}

		const blockEnd = findBlockTagEnd(input, lower, open, close)
		i = blockEnd ?? close + 1
	}

	return out
}

function extractTag(block: string, tag: 'title' | 'link' | 'pubDate' | 'description'): string {
	const openToken = `<${tag}>`
	const closeToken = `</${tag}>`
	const start = block.indexOf(openToken)
	if (start === -1) return ''
	const contentStart = start + openToken.length
	const end = block.indexOf(closeToken, contentStart)
	if (end === -1) return ''
	return unwrapCdata(block.slice(contentStart, end))
}

function decodeHtml(text: string): string {
	let cleaned = text
	while (cleaned.includes('<![CDATA[')) {
		const start = cleaned.indexOf('<![CDATA[')
		const end = cleaned.indexOf(']]>', start + 9)
		if (end === -1) {
			cleaned = cleaned.slice(0, start) + cleaned.slice(start + 9)
			break
		}
		cleaned = cleaned.slice(0, start) + cleaned.slice(start + 9, end) + cleaned.slice(end + 3)
	}

	return decodeEntities(stripTagsLinear(cleaned)).replace(/\s+/g, ' ').trim()
}

function formatDate(pubDate: string): string {
	if (!pubDate) return ''
	const parsed = new Date(pubDate)
	if (Number.isNaN(parsed.getTime())) return ''
	return parsed.toISOString().slice(0, 10)
}

function truncate(text: string, maxLength: number): string {
	if (text.length <= maxLength) return text
	return `${text.slice(0, maxLength - 1).trimEnd()}…`
}

function extractEnclosure(block: string): string {
	const lower = block.toLowerCase()
	let searchFrom = 0

	while (searchFrom < lower.length) {
		const start = lower.indexOf('<enclosure', searchFrom)
		if (start === -1) return ''
		const nextChar = lower[start + 10]
		if (nextChar !== undefined && !/[\s/>]/.test(nextChar)) {
			searchFrom = start + 10
			continue
		}
		const end = block.indexOf('>', start + 10)
		if (end === -1) return ''

		const tagText = block.slice(start, end + 1)
		const urlMatch = tagText.match(/\burl\s*=\s*(?:"([^"]*)"|'([^']*)')/i)
		const rawUrl = urlMatch?.[1] ?? urlMatch?.[2] ?? ''
		return sanitizeHttpUrl(decodeEntities(rawUrl))
	}

	return ''
}

export function parseSubstackRss(xml: string, limit = DEFAULT_LIMIT): PostPreview[] {
	if (typeof xml !== 'string' || xml.length === 0) return []
	if (!Number.isFinite(limit) || limit <= 0) return []

	const boundedLimit = Math.min(Math.floor(limit), MAX_LIMIT)
	const boundedXml = xml.length > MAX_FEED_LENGTH ? xml.slice(0, MAX_FEED_LENGTH) : xml

	const posts: PostPreview[] = []
	let cursor = 0

	while (posts.length < boundedLimit && cursor < boundedXml.length) {
		const itemStart = boundedXml.indexOf('<item>', cursor)
		if (itemStart === -1) break
		const contentStart = itemStart + 6
		const itemEnd = boundedXml.indexOf('</item>', contentStart)
		if (itemEnd === -1) break

		cursor = itemEnd + 7
		const item = boundedXml.slice(contentStart, itemEnd)

		const url = sanitizeHttpUrl(decodeEntities(extractTag(item, 'link')))
		if (!url) continue

		const title = decodeHtml(extractTag(item, 'title'))
		const date = formatDate(extractTag(item, 'pubDate'))
		const excerpt = truncate(decodeHtml(extractTag(item, 'description')), EXCERPT_LENGTH)
		const coverImage = extractEnclosure(item)

		posts.push({ title, url, date, excerpt, coverImage })
	}

	return posts
}
