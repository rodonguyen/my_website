import type { Plugin } from 'vite'
import { parseSubstackRss } from '../src/data/parseSubstackRss'
import type { PostPreview } from '../src/data/types'

const VIRTUAL_MODULE_ID = 'virtual:substack-posts'
const RESOLVED_VIRTUAL_MODULE_ID = '\0' + VIRTUAL_MODULE_ID
const FEED_URL = 'https://rodonguyen.substack.com/feed'
const FETCH_TIMEOUT_MS = 10_000
const MAX_FEED_BYTES = 2 * 1024 * 1024 // 2 MiB
const ALLOWED_CONTENT_TYPES = ['xml', 'rss', 'atom', 'text/plain']

let cachedPosts: PostPreview[] = []

function isAllowedContentType(contentType: string | null): boolean {
	if (!contentType) return true
	const lower = contentType.toLowerCase()
	return ALLOWED_CONTENT_TYPES.some((token) => lower.includes(token))
}

async function readResponseTextWithLimit(response: Response, maxBytes: number): Promise<string> {
	const contentLengthHeader = response.headers.get('content-length')
	if (contentLengthHeader) {
		const declaredLength = Number.parseInt(contentLengthHeader, 10)
		if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
			throw new Error(`Feed exceeds maximum size (${declaredLength} > ${maxBytes} bytes)`)
		}
	}

	if (!response.body) {
		const text = await response.text()
		if (new TextEncoder().encode(text).byteLength > maxBytes) {
			throw new Error(`Feed exceeds maximum size (${maxBytes} bytes)`)
		}
		return text
	}

	const reader = response.body.getReader()
	const decoder = new TextDecoder('utf-8')
	let totalBytes = 0
	let result = ''

	try {
		while (true) {
			const { done, value } = await reader.read()
			if (done) break
			totalBytes += value.byteLength
			if (totalBytes > maxBytes) {
				await reader.cancel()
				throw new Error(`Feed exceeds maximum size (${maxBytes} bytes)`)
			}
			result += decoder.decode(value, { stream: true })
		}
		result += decoder.decode()
		return result
	} finally {
		reader.releaseLock()
	}
}

export async function fetchLatestPosts(fetchImpl: typeof fetch = fetch): Promise<PostPreview[]> {
	const response = await fetchImpl(FEED_URL, {
		signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
		redirect: 'follow',
		headers: {
			Accept: 'application/rss+xml, application/xml, text/xml;q=0.9'
		}
	})

	if (!response.ok) {
		throw new Error(`HTTP ${response.status}`)
	}

	if (response.url) {
		const finalUrl = new URL(response.url)
		if (finalUrl.protocol !== 'https:') {
			throw new Error(`Unexpected redirect protocol: ${finalUrl.protocol}`)
		}
	}

	const contentType = response.headers.get('content-type')
	if (!isAllowedContentType(contentType)) {
		throw new Error(`Unexpected content-type: ${contentType}`)
	}

	const xml = await readResponseTextWithLimit(response, MAX_FEED_BYTES)
	const posts = parseSubstackRss(xml)

	if (posts.length === 0) {
		throw new Error('No posts found in feed')
	}

	console.log(`[substack-rss] Fetched ${posts.length} post(s)`)
	return posts
}

export function serializePostsModule(posts: PostPreview[]): string {
	// Escape '<' so serialized JSON cannot prematurely terminate a <script> tag if ever inlined.
	const safeJson = JSON.stringify(posts).replace(/</g, '\\u003c')
	return `export default ${safeJson}`
}

export function substackRssPlugin(): Plugin {
	return {
		name: 'substack-rss',
		async buildStart() {
			try {
				cachedPosts = await fetchLatestPosts()
			} catch (error) {
				console.warn('[substack-rss] Fetch failed, showing no posts:', error)
				cachedPosts = []
			}
		},
		resolveId(id) {
			if (id === VIRTUAL_MODULE_ID) {
				return RESOLVED_VIRTUAL_MODULE_ID
			}
		},
		load(id) {
			if (id === RESOLVED_VIRTUAL_MODULE_ID) {
				return serializePostsModule(cachedPosts)
			}
		}
	}
}
