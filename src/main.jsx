import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/globals.css'
import { seedPmsData } from './store/pmsStore'

// Fill in room/rate master data (and migrate older saved data) before any page reads it.
seedPmsData()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
