import { MotionConfig } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import '@fontsource/space-grotesk/latin-400.css'
import '@fontsource/space-grotesk/latin-600.css'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/big-shoulders-display/latin-500'
import '@fontsource/big-shoulders-display/latin-700'
import '@fontsource/patrick-hand/latin-400.css'
import '@fontsource/eb-garamond/latin-500.css'
import './index.css'
import './i18n'
import App from './App'
import { SessionProvider } from './state/session'
import { ThemeProvider } from './state/theme'

// HashRouter works on any static host and inside a sandboxed preview. Once Go
// serves the app (with an index.html fallback), switch to BrowserRouter.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <ThemeProvider>
        <SessionProvider>
          <MotionConfig reducedMotion="user">
            <App />
          </MotionConfig>
        </SessionProvider>
      </ThemeProvider>
    </HashRouter>
  </StrictMode>,
)
