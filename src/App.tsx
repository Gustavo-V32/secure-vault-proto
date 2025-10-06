import React from 'react'
import { useVaultStore } from './state/vaultStore'
import Login from './components/Login'
import Dashboard from './components/Dashboard'

export default function App() {
  const unlocked = useVaultStore(s => s.unlocked)
  return (
    <div className="min-h-screen">
      {unlocked ? <Dashboard /> : <Login />}
    </div>
  )
}