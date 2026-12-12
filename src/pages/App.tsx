import NavBar from '../components/NavBar'
import Home from './Home'
import Footer from '../components/Footer'
import InkFlowAtmosphere from '../components/PageAtmosphere/InkFlowAtmosphere'

import { Suspense, lazy, useState } from 'react'
import { Outlet, BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
const List100 = lazy(() => import('./List100'))
const TimeIHaveLeft = lazy(() => import('./TimeIHaveLeft'))
const NotFound = lazy(() => import('./NotFound'))
const SideProjects = lazy(() => import('./SideProjects'))
const Career = lazy(() => import('./Career'))
const Visitors = lazy(() => import('./Visitors'))
const Ickg26 = lazy(() => import('./Ickg26'))
const AskRodo = lazy(() => import('../components/AskRodo'))

function RouteFallback() {
	return (
		<div className="flex min-h-[60vh] items-center justify-center" role="status" aria-live="polite">
			<span className="loading loading-spinner loading-lg" />
			<span className="sr-only">Loading…</span>
		</div>
	)
}

function AppShell() {
	const [contactHighlightKey, setContactHighlightKey] = useState(0)

	const handleContactClick = () => {
		const footer = document.getElementById('contact')
		if (footer) {
			const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
			footer.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'end' })
		}
		setContactHighlightKey((count) => count + 1)
	}

	return (
		<div className="app-shell relative isolate flex min-h-screen flex-col">
			<InkFlowAtmosphere />
			<NavBar onContactClick={handleContactClick} />
			<div className="relative flex min-h-0 flex-1 flex-col">
				<div className="flex-1">
					<Suspense fallback={<RouteFallback />}>
						<Outlet />
					</Suspense>
				</div>
				<Footer highlightKey={contactHighlightKey} />
			</div>
			<Suspense fallback={null}>
				<AskRodo />
			</Suspense>
		</div>
	)
}

function App() {
	return (
		<div className="App flex min-h-screen flex-col">
			<BrowserRouter>
				<Routes>
					<Route path="/" element={<AppShell />}>
						<Route index element={<Home />} />
						<Route path="list100" element={<List100 />} />
						<Route path="list-100" element={<Navigate to="/list100" replace />} />
						<Route path="career" element={<Career />} />
						<Route path="apps/timeihaveleft" element={<TimeIHaveLeft />} />
						<Route path="apps" element={<SideProjects />}></Route>
						<Route path="visitors" element={<Visitors />} />
						<Route path="ickg26" element={<Ickg26 />} />
						<Route path="*" element={<NotFound />} />
					</Route>
				</Routes>
			</BrowserRouter>
		</div>
	)
}

export default App
