import { parseSubstackRss } from './parseSubstackRss'

const SAMPLE_FEED = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <item>
      <title><![CDATA[What happens if you try your BEST?]]></title>
      <description><![CDATA[my rather chaotic June. come, take a sit]]></description>
      <link>https://rodonguyen.substack.com/p/what-happens-if-you-try-your-best</link>
      <pubDate>Mon, 29 Jun 2026 14:16:35 GMT</pubDate>
      <enclosure url="https://substackcdn.com/image/cover.png" length="0" type="image/jpeg"/>
    </item>
    <item>
      <title>Second post</title>
      <description>Just a short note</description>
      <link>https://example.com/second</link>
      <pubDate>Sun, 17 Nov 2024 12:02:37 GMT</pubDate>
    </item>
  </channel>
</rss>`

describe('parseSubstackRss', () => {
	it('reads title, teaser, link, date, and cover from a Substack item', () => {
		const [latest] = parseSubstackRss(SAMPLE_FEED, 1)

		expect(latest).toEqual({
			title: 'What happens if you try your BEST?',
			url: 'https://rodonguyen.substack.com/p/what-happens-if-you-try-your-best',
			date: '2026-06-29',
			excerpt: 'my rather chaotic June. come, take a sit',
			coverImage: 'https://substackcdn.com/image/cover.png'
		})
	})

	it('omits coverImage when the item has no enclosure', () => {
		const posts = parseSubstackRss(SAMPLE_FEED, 2)

		expect(posts).toHaveLength(2)
		expect(posts[1].coverImage).toBe('')
		expect(posts[1].title).toBe('Second post')
	})

	it('skips items with malicious or non-http(s) link protocols', () => {
		const maliciousFeed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <item>
      <title>XSS Link</title>
      <description>bad</description>
      <link>javascript:alert(1)</link>
      <pubDate>Mon, 29 Jun 2026 14:16:35 GMT</pubDate>
    </item>
    <item>
      <title>Data Link</title>
      <description>bad</description>
      <link>data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;</link>
      <pubDate>Mon, 29 Jun 2026 14:16:35 GMT</pubDate>
    </item>
    <item>
      <title>Protocol-relative Link</title>
      <description>bad</description>
      <link>//evil.example/post</link>
      <pubDate>Mon, 29 Jun 2026 14:16:35 GMT</pubDate>
    </item>
    <item>
      <title>Credentials Link</title>
      <description>bad</description>
      <link>https://user:pass@evil.example/post</link>
      <pubDate>Mon, 29 Jun 2026 14:16:35 GMT</pubDate>
    </item>
    <item>
      <title>Safe Post</title>
      <description>ok</description>
      <link>https://rodonguyen.substack.com/p/safe</link>
      <pubDate>Mon, 29 Jun 2026 14:16:35 GMT</pubDate>
    </item>
  </channel>
</rss>`

		const posts = parseSubstackRss(maliciousFeed, 4)

		expect(posts).toHaveLength(1)
		expect(posts[0].title).toBe('Safe Post')
		expect(posts[0].url).toBe('https://rodonguyen.substack.com/p/safe')
	})

	it('strips malicious coverImage protocols while keeping the post', () => {
		const feed = `<rss><channel>
			<item>
				<title>Cover XSS</title>
				<description>Note</description>
				<link>https://rodonguyen.substack.com/p/one</link>
				<pubDate>Mon, 29 Jun 2026 14:16:35 GMT</pubDate>
				<enclosure url="javascript:alert(1)" type="image/jpeg"/>
			</item>
			<item>
				<title>Cover Data URI</title>
				<description>Note</description>
				<link>https://rodonguyen.substack.com/p/two</link>
				<pubDate>Mon, 29 Jun 2026 14:16:35 GMT</pubDate>
				<enclosure url="data:image/svg+xml,&lt;svg onload=alert(1)&gt;" type="image/svg+xml"/>
			</item>
			<item>
				<title>Cover With Encoded Query</title>
				<description>Note</description>
				<link>https://rodonguyen.substack.com/p/three</link>
				<pubDate>Mon, 29 Jun 2026 14:16:35 GMT</pubDate>
				<enclosure url="https://substackcdn.com/image.png?w=600&amp;q=80" type="image/png"/>
			</item>
		</channel></rss>`

		const posts = parseSubstackRss(feed, 4)

		expect(posts).toHaveLength(3)
		expect(posts[0].coverImage).toBe('')
		expect(posts[1].coverImage).toBe('')
		expect(posts[2].coverImage).toBe('https://substackcdn.com/image.png?w=600&q=80')
	})

	it('decodes entities in a single pass and rejects invalid or control code points', () => {
		const feed = `<rss><channel>
			<item>
				<title><![CDATA[<b>Rock &amp;amp; Roll &#x1F680; &#0; &#9999999; &#55296;</b>]]></title>
				<description><![CDATA[<p>2 &lt; 3 &amp; 4 &gt; 1 &mdash; Rodo&apos;s note<script>alert(1)]]></description>
				<link>https://rodonguyen.substack.com/p/entities</link>
				<pubDate>not-a-real-date</pubDate>
			</item>
		</channel></rss>`

		const [post] = parseSubstackRss(feed, 1)

		// Single-pass decoding: &amp;amp; -> &amp; (not &), supplementary emoji works, NUL/out-of-range/surrogate dropped
		expect(post.title).toBe('Rock &amp; Roll 🚀')
		// Unclosed <script> tag in CDATA is dropped safely
		expect(post.excerpt).toBe("2 < 3 & 4 > 1 — Rodo's note")
		// Unparseable dates become empty string rather than echoing raw untrusted input
		expect(post.date).toBe('')
	})

	it('handles malformed ReDoS-style inputs in linear time without throwing', () => {
		const adversarial =
			'<item>' +
			'<enclosure ' +
			'a='.repeat(20_000) +
			'<title>' +
			'&'.repeat(20_000) +
			'</title>' +
			'<link>https://rodonguyen.substack.com/p/ok</link>' +
			'</item>'

		const start = performance.now()
		const posts = parseSubstackRss(adversarial, 4)
		const elapsedMs = performance.now() - start

		expect(posts).toHaveLength(1)
		expect(posts[0].coverImage).toBe('')
		expect(elapsedMs).toBeLessThan(250)
	})

	it('returns an empty list for empty input or non-positive limits', () => {
		expect(parseSubstackRss('', 4)).toEqual([])
		expect(parseSubstackRss(SAMPLE_FEED, 0)).toEqual([])
		expect(parseSubstackRss(SAMPLE_FEED, -1)).toEqual([])
		expect(parseSubstackRss(SAMPLE_FEED, Number.NaN)).toEqual([])
	})
})
