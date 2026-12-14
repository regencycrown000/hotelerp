import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/globals.css'
import { seedPmsData, migrateSharedData } from './store/pmsStore'
import { installSync } from './store/sync'

// Fill in room/rate master data (and migrate older saved data) before any page reads it.
seedPmsData()
// Then keep room & rate data in step with the API (after seeding, so the server copy wins).
installSync({ afterFirstPull: [migrateSharedData] })

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
