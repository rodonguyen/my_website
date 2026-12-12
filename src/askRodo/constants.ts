export const DEFAULT_ASK_RODO_API_URL = 'https://api.rodonguyen.dev'
export const MAX_CONTEXT_MESSAGES = 6
export const MAX_INPUT_CHARS = 500
export const INPUT_COUNTER_THRESHOLD = 400
export const HEALTH_TIMEOUT_MS = 8_000
export const CHAT_TIMEOUT_MS = 120_000

export const STARTER_QUESTION_KEYS = [
	'starterAiMl',
	'starterProjects',
	'starterGriffith',
	'starterContact'
] as const

export type StarterQuestionKey = (typeof STARTER_QUESTION_KEYS)[number]
