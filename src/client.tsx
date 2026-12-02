import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'

const root = document.getElementById('root')!
const base = import.meta.env.BASE_URL
const app = <BrowserRouter basename={base}><App /></BrowserRouter>
const path = window.location.pathname === base ? `${base}en` : window.location.pathname.replace(/\/$/, '')

if (root.dataset.renderedPath === path) hydrateRoot(root, app)
else createRoot(root).render(app)
