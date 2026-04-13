import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'mathlive'
import App from './App'
import './styles/app.css'

// MathLive: forzar ruta de fuentes desde /public (más estable en dev y build)
// eslint-disable-next-line no-undef
if (typeof window !== 'undefined' && window.MathfieldElement) {
  // eslint-disable-next-line no-undef
  window.MathfieldElement.fontsDirectory = '/mathlive/fonts'
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
