import ReactDOM from 'react-dom/client'
import App from './pages/App'
import './stylesheets/index.css'
import './i18n/config'
import './posthog'

const rootElement = document.getElementById('root')
if (!rootElement) {
	throw new Error('Root element #root not found')
}

ReactDOM.createRoot(rootElement).render(<App />)
