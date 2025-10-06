import React from 'react'
import logo from '../assets/logo-canaa.svg'
import { useVaultStore } from '../state/vaultStore'

export default function Header() {
  const lock = useVaultStore(s => s.lock)
  return (
    <header className="bg-canaaBlue text-white">
      <div className="max-w-6xl mx-auto flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <img src={logo} alt="Canaã Telecom" className="h-8" />
          <span className="font-semibold">Secure Vault</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 bg-white/10 rounded hover:bg-white/20" onClick={() => lock()}>Bloquear</button>
        </div>
      </div>
    </header>
  )
}