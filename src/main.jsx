import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/bodoni-moda/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/great-vibes/latin-400.css'
import './styles/index.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>,
)
