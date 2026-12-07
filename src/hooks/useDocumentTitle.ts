import { useEffect } from 'react'
import { getWindowTitle } from '../utils/utils'

/** Updates `document.title` for a route path after render. */
export function usePageTitle(path: string): void {
	useEffect(() => {
		document.title = getWindowTitle(path)
	}, [path])
}
