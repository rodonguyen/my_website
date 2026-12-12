import type { HealthPayload, HealthState } from './types'

/**
 * Maps an HTTP health response to online/sleeping.
 * Only HTTP 200 with `status: "ok"` counts as awake; everything else is sleeping.
 */
export function interpretHealthResponse(status: number, payload: HealthPayload | null): Exclude<HealthState, 'checking'> {
	if (status !== 200 || !payload || typeof payload !== 'object') return 'sleeping'
	if (payload.status !== 'ok') return 'sleeping'
	return 'online'
}

/** Treat network failures, aborts, and non-JSON bodies as sleeping. */
export function healthStateFromFailure(): Exclude<HealthState, 'checking'> {
	return 'sleeping'
}
