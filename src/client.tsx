import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'

const root = document.getElementById('root')!
const base = import.meta.env.BASE_URL
const path = window.location.pathname === base ? `${base}en` : window.location.pathname.replace(/\/$/, '')

async function render() {
  const catalogue = path.endsWith('/animal-use') ? await import('./pages/AnimalUse') : undefined
  const app = <BrowserRouter basename={base}><App AnimalUsePage={catalogue?.AnimalUsePage} /></BrowserRouter>
  createRoot(root).render(app)
}

void render()
