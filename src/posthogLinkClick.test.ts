import { installLinkClickTracking, linkClickProperties, type LinkClickProperties } from './posthogLinkClick'

function anchor(html: string): HTMLAnchorElement {
	const host = document.createElement('div')
	host.innerHTML = html
	const link = host.querySelector('a')
	if (!(link instanceof HTMLAnchorElement)) throw new Error('missing anchor')
	document.body.appendChild(host)
	return link
}

describe('linkClickProperties', () => {
	afterEach(() => {
		document.body.innerHTML = ''
	})

	it('records the destination, label, page, and whether the link leaves the site', () => {
		const link = anchor('<a href="https://github.com/rodonguyen/">GitHub</a>')

		expect(linkClickProperties(link, '/')).toEqual({
			href: 'https://github.com/rodonguyen/',
			text: 'GitHub',
			page: '/',
			outbound: true
		})
	})

	it('treats same-site paths as on-site and mailto as outbound', () => {
		expect(linkClickProperties(anchor('<a href="/apps">Apps</a>'), '/')?.outbound).toBe(false)
		expect(linkClickProperties(anchor('<a href="mailto:rodonguyendd@gmail.com">Email</a>'))?.outbound).toBe(true)
	})

	it('uses the accessible name when the visible text is only an icon', () => {
		const link = anchor('<a href="https://x.com/rodonguyen" aria-label="X"><svg></svg></a>')
		expect(linkClickProperties(link)?.text).toBe('X')

		const titled = anchor('<a href="https://youtube.com/@rodo.mp4" title="YouTube"><img alt=""></a>')
		expect(linkClickProperties(titled)?.text).toBe('YouTube')
	})

	it('collapses whitespace in the label', () => {
		const link = anchor('<a href="/list100">List\n\t100</a>')
		expect(linkClickProperties(link)?.text).toBe('List 100')
	})

	it('records an in-page section link', () => {
		expect(linkClickProperties(anchor('<a href="#section">Section</a>'), '/career')).toEqual({
			href: '#section',
			text: 'Section',
			page: '/career',
			outbound: false
		})
	})

	it('ignores a link with no destination and a javascript link', () => {
		expect(linkClickProperties(anchor('<a>Nowhere</a>'))).toBeNull()
		expect(linkClickProperties(anchor('<a href="#">Top</a>'))).toBeNull()
		expect(linkClickProperties(anchor('<a href="  #  ">Top</a>'))).toBeNull()
		expect(linkClickProperties(anchor('<a href="javascript:alert(1)">Bad</a>'))).toBeNull()
	})
})

describe('installLinkClickTracking', () => {
	let stop: (() => void) | undefined
	const clicks: LinkClickProperties[] = []
	const blockNavigation = (event: Event) => event.preventDefault()

	beforeEach(() => {
		clicks.length = 0
		document.addEventListener('click', blockNavigation)
		document.addEventListener('auxclick', blockNavigation)
		stop = installLinkClickTracking((properties) => {
			clicks.push(properties)
		})
	})

	afterEach(() => {
		stop?.()
		document.removeEventListener('click', blockNavigation)
		document.removeEventListener('auxclick', blockNavigation)
		document.body.innerHTML = ''
	})

	it('captures a click on a child inside the link', () => {
		const link = anchor('<a href="/career">Career <span>now</span></a>')
		link.querySelector('span')?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))

		expect(clicks).toEqual([
			{
				href: '/career',
				text: 'Career now',
				page: window.location.pathname,
				outbound: false
			}
		])
	})

	it('captures a middle click and ignores a right click', () => {
		const link = anchor('<a href="https://rodonguyen.substack.com/">Writing</a>')
		link.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 1 }))
		link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 2 }))

		expect(clicks).toHaveLength(1)
		expect(clicks[0]?.href).toBe('https://rodonguyen.substack.com/')
	})

	it('ignores the site nav and still records that destination in the page', () => {
		const host = document.createElement('div')
		host.innerHTML = `
			<header class="site-top-wrap"><a href="/career">Career</a></header>
			<a href="/career">Career in the page</a>
		`
		document.body.appendChild(host)
		host
			.querySelector('header a')
			?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))
		host
			.querySelectorAll('a')[1]
			?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))

		expect(clicks.map((click) => click.text)).toEqual(['Career in the page'])
	})

	it('ignores clicks that are not on a link', () => {
		const button = document.createElement('button')
		button.textContent = 'Contact'
		document.body.appendChild(button)
		button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))

		expect(clicks).toEqual([])
	})

	it('stops capturing after uninstall', () => {
		const link = anchor('<a href="/visitors">Visitors</a>')
		stop?.()
		stop = undefined
		link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }))

		expect(clicks).toEqual([])
	})
})
