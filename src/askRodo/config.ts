import { sanitizeHttpUrl } from '../utils/safeUrl'
import { DEFAULT_ASK_RODO_API_URL } from './constants'

/**
 * Resolves the Ask Rodo API base URL from `VITE_ASK_RODO_API_URL`, falling back
 * to the self-hosted production endpoint. Trailing slashes are stripped.
 */
export function getAskRodoApiUrl(): string {
	const raw = import.meta.env.VITE_ASK_RODO_API_URL?.trim()
	const sanitized = sanitizeHttpUrl(raw)
	const usable =
		sanitized && (import.meta.env.DEV || sanitized.startsWith('https://')) ? sanitized : DEFAULT_ASK_RODO_API_URL

	return usable.replace(/\/+$/, '')
}
