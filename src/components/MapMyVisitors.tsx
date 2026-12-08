import { useEffect, useRef, useState } from 'react'
import MapLoading from './MapLoading'

const MAP_SCRIPT_ID = 'mapmyvisitors'
const MAP_WIDGET_ID = 'mapmyvisitors-widget'
const MAP_WIDTH = 630
const LOAD_TIMEOUT_MS = 12000
const POLL_INTERVAL_MS = 100
const MAP_SRC = `https://mapmyvisitors.com/map.js?cl=ffffff&w=${MAP_WIDTH}&t=tt&d=YJfmk2e1sVdI8BFKOiVS8BHhxCU8V8wXL9lbcL2DYTY&cmo=ff7777&co=006fbe`

const isWidgetReady = (host: HTMLElement): boolean =>
	Boolean(document.getElementById(MAP_WIDGET_ID) || host.querySelector('iframe, canvas'))

const MapMyVisitors = () => {
	const hostRef = useRef<HTMLDivElement>(null)
	const [ready, setReady] = useState(false)

	useEffect(() => {
		const host = hostRef.current
		if (!host) return

		let cancelled = false
		let intervalId: number | undefined
		let timeoutId: number | undefined
		let observer: MutationObserver | undefined

		const stopWatching = () => {
			if (intervalId !== undefined) window.clearInterval(intervalId)
			if (timeoutId !== undefined) window.clearTimeout(timeoutId)
			observer?.disconnect()
		}

		const reveal = () => {
			stopWatching()
			if (!cancelled) setReady(true)
		}

		const existingScript = document.getElementById(MAP_SCRIPT_ID)
		let injectedScript: HTMLScriptElement | null = null
		if (!existingScript) {
			injectedScript = document.createElement('script')
			injectedScript.id = MAP_SCRIPT_ID
			injectedScript.async = true
			injectedScript.referrerPolicy = 'strict-origin-when-cross-origin'
			injectedScript.src = MAP_SRC
			injectedScript.onerror = reveal
			host.appendChild(injectedScript)
		}

		if (isWidgetReady(host)) {
			reveal()
		} else {
			if ('MutationObserver' in window) {
				observer = new MutationObserver(() => {
					if (isWidgetReady(host)) reveal()
				})
				observer.observe(host.parentElement ?? host, { childList: true, subtree: true })
			}

			intervalId = window.setInterval(() => {
				if (isWidgetReady(host)) reveal()
			}, POLL_INTERVAL_MS)

			timeoutId = window.setTimeout(reveal, LOAD_TIMEOUT_MS)
		}

		return () => {
			cancelled = true
			stopWatching()
			document.getElementById(MAP_WIDGET_ID)?.remove()
			if (injectedScript) {
				injectedScript.onerror = null
				injectedScript.remove()
			} else {
				existingScript?.remove()
			}
		}
	}, [])

	return (
		<div className="visitors-map mx-auto" aria-busy={!ready}>
			<div ref={hostRef} className="visitors-map__host" />
			{!ready ? <MapLoading /> : null}
		</div>
	)
}

export default MapMyVisitors
