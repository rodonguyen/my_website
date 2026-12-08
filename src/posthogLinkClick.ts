const MAX_LINK_TEXT = 120
const MAX_HREF = 500

export type LinkClickProperties = {
	href: string
	text: string
	page: string
	outbound: boolean
}

function linkLabel(anchor: HTMLAnchorElement): string {
	const label = anchor.getAttribute('aria-label') || anchor.getAttribute('title') || anchor.textContent || ''
	return label.replace(/\s+/g, ' ').trim().slice(0, MAX_LINK_TEXT)
}

function isOutbound(href: string): boolean {
	const leavesThisSite = href.startsWith('mailto:') || href.startsWith('tel:')
	if (leavesThisSite) return true
	try {
		return new URL(href, window.location.href).origin !== window.location.origin
	} catch {
		return false
	}
}

function destinationHref(anchor: HTMLAnchorElement): string | null {
	const href = anchor.getAttribute('href')?.trim() ?? ''
	const hasNoDestination = href.length === 0 || href === '#'
	const isScript = href.toLowerCase().startsWith('javascript:')
	const isTooLong = href.length > MAX_HREF
	if (hasNoDestination || isScript || isTooLong) return null
	return href
}

export function linkClickProperties(
	anchor: HTMLAnchorElement,
	page = window.location.pathname
): LinkClickProperties | null {
	const href = destinationHref(anchor)
	if (!href) return null

	return {
		href,
		text: linkLabel(anchor),
		page,
		outbound: isOutbound(href)
	}
}

function eventTargetElement(event: Event): Element | null {
	if (event.target instanceof Element) return event.target
	if (event.target instanceof Node) return event.target.parentElement
	return null
}

function isPrimaryClick(event: MouseEvent): boolean {
	return event.type === 'click' && event.button === 0
}

function isMiddleClick(event: MouseEvent): boolean {
	return event.type === 'auxclick' && event.button === 1
}

function isNavLink(anchor: HTMLAnchorElement): boolean {
	return anchor.closest('header.site-top-wrap') !== null
}

export function installLinkClickTracking(capture: (properties: LinkClickProperties) => void): () => void {
	const onClick = (event: MouseEvent) => {
		if (!isPrimaryClick(event) && !isMiddleClick(event)) return

		const element = eventTargetElement(event)
		const anchor = element?.closest('a')
		if (!(anchor instanceof HTMLAnchorElement) || isNavLink(anchor)) return

		const properties = linkClickProperties(anchor)
		if (!properties) return
		capture(properties)
	}

	const beforeRouterPreventDefault = true
	document.addEventListener('click', onClick, beforeRouterPreventDefault)
	document.addEventListener('auxclick', onClick, beforeRouterPreventDefault)
	return () => {
		document.removeEventListener('click', onClick, beforeRouterPreventDefault)
		document.removeEventListener('auxclick', onClick, beforeRouterPreventDefault)
	}
}
