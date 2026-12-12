/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly VITE_POSTHOG_KEY?: string
	readonly VITE_POSTHOG_HOST?: string
	readonly VITE_ASK_RODO_API_URL?: string
}

interface ImportMeta {
	readonly env: ImportMetaEnv
}

declare module 'virtual:substack-posts' {
	import type { PostPreview } from './src/data/types'
	const posts: PostPreview[]
	export default posts
}
