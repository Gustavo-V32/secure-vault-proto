import React from 'react'
import { useVaultStore } from '../state/vaultStore'
import { VaultEntry } from '../lib/types'

export default function EntryList({ onEdit }: { onEdit: (e: VaultEntry) => void }) {
  const data = useVaultStore(s => s.data)
  const q = useVaultStore(s => s.query).toLowerCase()
  const tag = useVaultStore(s => s.tagFilter)
  const del = useVaultStore(s => s.deleteEntry)

  const entries = (data?.entries || []).filter(e => {
    const matchQ = [e.system, e.purpose, e.username, e.url].filter(Boolean).some(v => v!.toLowerCase().includes(q))
    const matchTag = !tag || e.tags.includes(tag)
    return matchQ && matchTag
  })

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text)
    alert('Copiado para a área de transferência')
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {entries.map(e => (
        <div key={e.id} className="rounded-2xl border bg-white p-4 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-lg font-semibold">{e.system}</div>
              <div className="text-sm text-gray-600">{e.purpose}</div>
              {e.url && <a href={e.url} target="_blank" className="text-canaaBlue text-sm underline">{e.url}</a>}
            </div>
            <div className="flex gap-2">
              <button className="text-sm underline" onClick={() => copy(e.username)}>Copiar usuário</button>
              <button className="text-sm underline" onClick={() => copy(e.password)}>Copiar senha</button>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {e.tags.map(t => <span key={t} className="px-2 py-0.5 rounded-full bg-canaaGreen/10 text-canaaGreen text-xs">{t}</span>)}
          </div>
          <div className="mt-3 flex gap-2">
            <button className="px-3 py-1 rounded bg-canaaBlue text-white" onClick={() => onEdit(e)}>Editar</button>
            <button className="px-3 py-1 rounded border" onClick={() => del(e.id)}>Excluir</button>
          </div>
        </div>
      ))}
      {!entries.length && <div className="text-gray-500">Nenhum registro encontrado.</div>}
    </div>
  )
}