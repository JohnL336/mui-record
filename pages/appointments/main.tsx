import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import '@fontsource-variable/hanken-grotesk'
import App from './App.tsx'
import appointmentsTheme from './appointmentsTheme.ts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={appointmentsTheme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>,
)
