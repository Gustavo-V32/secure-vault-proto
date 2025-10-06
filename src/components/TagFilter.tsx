import React from 'react'
import { useVaultStore } from '../state/vaultStore'

export default function TagFilter() {
  const data = useVaultStore(s => s.data)
  const tag = useVaultStore(s => s.tagFilter)
  const setTag = useVaultStore(s => s.setTagFilter)
  const tags = Array.from(new Set((data?.entries || []).flatMap(e => e.tags))).sort()
  return (
    <select value={tag} onChange={e => setTag(e.target.value)} className="rounded-2xl border p-3">
      <option value="">Todas as tags</option>
      {tags.map(t => <option key={t} value={t}>{t}</option>)}
    </select>
  )
}