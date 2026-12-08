const HTTP_PROTOCOLS = new Set(['http:', 'https:'])
const LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:'])
const CONTROL_CHARS_RE = /[\u0000-\u001f\u007f]/

function parseSafeAbsoluteUrl(trimmed: string, allowedProtocols: ReadonlySet<string>): string | undefined {
	let parsed: URL
	try {
		parsed = new URL(trimmed)
	} catch {
		return undefined
	}

	if (!allowedProtocols.has(parsed.protocol)) return undefined
	if (HTTP_PROTOCOLS.has(parsed.protocol) && (parsed.username || parsed.password)) return undefined

	return parsed.href
}

/**
 * Validates and normalizes an absolute http/https URL.
 * Rejects control characters, non-HTTP(S) schemes (javascript:, data:, file:, etc.),
 * protocol-relative URLs, and URLs with embedded credentials.
 */
export function sanitizeHttpUrl(raw: string | undefined | null): string {
	if (!raw) return ''
	const trimmed = raw.trim()
	if (!trimmed || CONTROL_CHARS_RE.test(trimmed)) return ''

	return parseSafeAbsoluteUrl(trimmed, HTTP_PROTOCOLS) ?? ''
}

/**
 * Validates a URL suitable for an HTML anchor `href`.
 * Allows http:, https:, mailto:, fragment (#...), and same-origin relative paths (/..., ./..., ../...)
 * while rejecting protocol-relative URLs (//...) and dangerous schemes (javascript:, data:, vbscript:, etc.).
 */
export function sanitizeHref(raw: string | undefined | null): string | undefined {
	if (!raw) return undefined
	const trimmed = raw.trim()
	if (!trimmed || CONTROL_CHARS_RE.test(trimmed)) return undefined

	if (trimmed.startsWith('#') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
		return trimmed
	}

	if (trimmed.startsWith('/')) {
		if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return undefined
		return trimmed
	}

	return parseSafeAbsoluteUrl(trimmed, LINK_PROTOCOLS)
}

/**
 * Ensures `noopener` and `noreferrer` are present in `rel` when `target` opens a new browsing context (`_blank`).
 */
export function ensureSafeRel(target: string | undefined, rel: string | undefined): string | undefined {
	if (target !== '_blank') return rel

	const tokens = new Set((rel ?? '').split(/\s+/).filter(Boolean))
	tokens.add('noopener')
	tokens.add('noreferrer')
	return Array.from(tokens).join(' ')
}
