import React from 'react'
import { useVaultStore } from '../state/vaultStore'

export default function SearchBar() {
  const q = useVaultStore(s => s.query)
  const setQ = useVaultStore(s => s.setQuery)
  return (
    <input
      value={q}
      onChange={e => setQ(e.target.value)}
      placeholder="Buscar por sistema, finalidade, usuário..."
      className="w-full rounded-2xl border p-3 outline-none focus:ring-2 focus:ring-canaaGreen"
    />
  )
}