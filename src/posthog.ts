import type { CaptureOptions, EventName, PostHog, Properties } from 'posthog-js'
import { installLinkClickTracking } from './posthogLinkClick'
import { sanitizeHttpUrl } from './utils/safeUrl'

const MAX_PENDING_EVENTS = 50

const posthogKey = import.meta.env.VITE_POSTHOG_KEY?.trim()
const rawPosthogHost = import.meta.env.VITE_POSTHOG_HOST?.trim()
const sanitizedHost = sanitizeHttpUrl(rawPosthogHost)
const posthogHost = sanitizedHost && (import.meta.env.DEV || sanitizedHost.startsWith('https://')) ? sanitizedHost : ''

if (!posthogKey) {
	if (import.meta.env.DEV) {
		throw new Error(
			'VITE_POSTHOG_KEY variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_POSTHOG_KEY is configured'
		)
	}
} else if (!posthogHost) {
	if (import.meta.env.DEV) {
		throw new Error(
			'VITE_POSTHOG_HOST variable required by PostHog is missing or invalid, this causes events to be silently missed. This error stops appearing once a valid VITE_POSTHOG_HOST is configured'
		)
	}
}

type CaptureArgs = [event: EventName, properties?: Properties | null, options?: CaptureOptions]

let client: PostHog | null = null
let enabled = Boolean(posthogKey && posthogHost)
// Events fired before posthog-js finishes loading are replayed in order once it is ready.
const pending: Array<() => void> = []

function capture(...args: CaptureArgs) {
	if (!enabled) return
	if (client) {
		client.capture(...args)
		return
	}
	if (pending.length < MAX_PENDING_EVENTS) {
		pending.push(() => client?.capture(...args))
	}
}

async function load() {
	if (!posthogKey || !posthogHost) return

	try {
		const { default: posthog } = await import('posthog-js')
		posthog.init(posthogKey, {
			api_host: posthogHost,
			defaults: '2026-05-30',
			capture_exceptions: {
				capture_unhandled_errors: true,
				capture_unhandled_rejections: true,
				capture_console_errors: false
			}
		})
		client = posthog
		pending.splice(0).forEach((replay) => replay())
	} catch {
		enabled = false
		pending.length = 0
	}
}

// Load analytics after the page is idle so posthog-js stays off the critical path.
// The click listener starts immediately so early clicks stay in the pending queue.
if (enabled) {
	installLinkClickTracking((properties) => {
		capture('link_clicked', properties)
	})

	const schedule: IdleRequestCallback = () => {
		void load()
	}
	if (typeof window.requestIdleCallback === 'function') {
		window.requestIdleCallback(schedule, { timeout: 2000 })
	} else {
		window.setTimeout(schedule, 1)
	}
}

const posthog = { capture }

export default posthog
