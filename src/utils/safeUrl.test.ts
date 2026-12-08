import { ensureSafeRel, sanitizeHref, sanitizeHttpUrl } from './safeUrl'

describe('sanitizeHttpUrl', () => {
	it('accepts valid http and https URLs', () => {
		expect(sanitizeHttpUrl('https://rodonguyen.dev/apps')).toBe('https://rodonguyen.dev/apps')
		expect(sanitizeHttpUrl('http://example.com/path?a=1&b=2')).toBe('http://example.com/path?a=1&b=2')
		expect(sanitizeHttpUrl('  https://example.com/trimmed  ')).toBe('https://example.com/trimmed')
	})

	it('rejects dangerous schemes, relative paths, control chars, and embedded credentials', () => {
		expect(sanitizeHttpUrl('javascript:alert(1)')).toBe('')
		expect(sanitizeHttpUrl('JaVaScRiPt:alert(1)')).toBe('')
		expect(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe('')
		expect(sanitizeHttpUrl('vbscript:msgbox(1)')).toBe('')
		expect(sanitizeHttpUrl('file:///etc/passwd')).toBe('')
		expect(sanitizeHttpUrl('mailto:test@example.com')).toBe('')
		expect(sanitizeHttpUrl('//evil.example/phish')).toBe('')
		expect(sanitizeHttpUrl('/relative/path')).toBe('')
		expect(sanitizeHttpUrl('https://user:pass@example.com/')).toBe('')
		expect(sanitizeHttpUrl('https://example.com/\nnewline')).toBe('')
		expect(sanitizeHttpUrl('')).toBe('')
		expect(sanitizeHttpUrl(undefined)).toBe('')
	})
})

describe('sanitizeHref', () => {
	it('accepts http, https, mailto, fragments, and safe relative paths', () => {
		expect(sanitizeHref('https://github.com/rodonguyen/')).toBe('https://github.com/rodonguyen/')
		expect(sanitizeHref('mailto:rodonguyendd@gmail.com')).toBe('mailto:rodonguyendd@gmail.com')
		expect(sanitizeHref('/apps/timeihaveleft')).toBe('/apps/timeihaveleft')
		expect(sanitizeHref('#section')).toBe('#section')
		expect(sanitizeHref('./resume.pdf')).toBe('./resume.pdf')
		expect(sanitizeHref('../home')).toBe('../home')
	})

	it('rejects javascript, data, protocol-relative, and malformed hrefs', () => {
		expect(sanitizeHref('javascript:alert(1)')).toBeUndefined()
		expect(sanitizeHref('java\tscript:alert(1)')).toBeUndefined()
		expect(sanitizeHref('data:image/svg+xml,<svg onload=alert(1)>')).toBeUndefined()
		expect(sanitizeHref('vbscript:msgbox(1)')).toBeUndefined()
		expect(sanitizeHref('//evil.example/redirect')).toBeUndefined()
		expect(sanitizeHref('/\\evil.example/redirect')).toBeUndefined()
		expect(sanitizeHref('https://user:pass@evil.example/')).toBeUndefined()
		expect(sanitizeHref('')).toBeUndefined()
		expect(sanitizeHref(undefined)).toBeUndefined()
	})
})

describe('ensureSafeRel', () => {
	it('always enforces noopener noreferrer when target is _blank', () => {
		expect(ensureSafeRel('_blank', undefined)).toBe('noopener noreferrer')
		expect(ensureSafeRel('_blank', 'me')).toBe('me noopener noreferrer')
		expect(ensureSafeRel('_blank', 'noopener')).toBe('noopener noreferrer')
		expect(ensureSafeRel('_blank', 'noopener noreferrer')).toBe('noopener noreferrer')
	})

	it('leaves rel unchanged for non-_blank targets', () => {
		expect(ensureSafeRel('_self', 'author')).toBe('author')
		expect(ensureSafeRel(undefined, undefined)).toBeUndefined()
	})
})
