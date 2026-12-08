import { fetchLatestPosts, serializePostsModule } from './substackRssPlugin'

const VALID_XML = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><item>
  <title>Hello</title>
  <description>World</description>
  <link>https://rodonguyen.substack.com/p/hello</link>
  <pubDate>Mon, 29 Jun 2026 14:16:35 GMT</pubDate>
</item></channel></rss>`

describe('substackRssPlugin', () => {
	it('passes an AbortSignal timeout and parses valid RSS responses', async () => {
		let receivedSignal: AbortSignal | undefined
		const mockFetch: typeof fetch = async (_input, init) => {
			receivedSignal = init?.signal ?? undefined
			return new Response(VALID_XML, {
				status: 200,
				headers: { 'content-type': 'application/rss+xml; charset=utf-8' }
			})
		}

		const posts = await fetchLatestPosts(mockFetch)

		expect(receivedSignal).toBeInstanceOf(AbortSignal)
		expect(posts).toHaveLength(1)
		expect(posts[0].url).toBe('https://rodonguyen.substack.com/p/hello')
	})

	it('rejects non-XML content types', async () => {
		const mockFetch: typeof fetch = async () =>
			new Response('<html>error</html>', {
				status: 200,
				headers: { 'content-type': 'text/html; charset=utf-8' }
			})

		await expect(fetchLatestPosts(mockFetch)).rejects.toThrow(/Unexpected content-type/)
	})

	it('rejects oversized feeds declared via content-length', async () => {
		const mockFetch: typeof fetch = async () =>
			new Response(VALID_XML, {
				status: 200,
				headers: {
					'content-type': 'application/xml',
					'content-length': String(10 * 1024 * 1024)
				}
			})

		await expect(fetchLatestPosts(mockFetch)).rejects.toThrow(/exceeds maximum size/)
	})

	it('rejects responses redirected to non-HTTPS protocols', async () => {
		const mockFetch: typeof fetch = async () => {
			const response = new Response(VALID_XML, {
				status: 200,
				headers: { 'content-type': 'application/xml' }
			})
			Object.defineProperty(response, 'url', { value: 'http://insecure.example/feed' })
			return response
		}

		await expect(fetchLatestPosts(mockFetch)).rejects.toThrow(/Unexpected redirect protocol/)
	})

	it('escapes < characters when serializing the virtual module', () => {
		const code = serializePostsModule([
			{
				title: '</script><script>alert(1)</script>',
				url: 'https://rodonguyen.substack.com/p/safe',
				date: '2026-06-29',
				excerpt: 'ok',
				coverImage: ''
			}
		])

		expect(code).not.toContain('</script>')
		expect(code).toContain('\\u003c/script>')
	})
})
