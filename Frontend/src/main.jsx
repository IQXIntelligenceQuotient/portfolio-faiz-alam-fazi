import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
const guide = root.querySelector('.cyber-guide')
if (guide) {
  // entry-server moves JSON-LD to the static head. React 19 hydrates this
  // non-executable script in place, unlike the title, meta and link elements.
  const schema = document.head.querySelector('script[data-ssg][type="application/ld+json"]')
  if (schema) {
    schema.removeAttribute('data-ssg')
    guide.prepend(schema)
  }
} else {
  document.querySelectorAll('[data-rh], [data-ssg]').forEach(node => node.remove())
}
const app = (
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>
)
if (guide) hydrateRoot(root, app)
else createRoot(root).render(app)
