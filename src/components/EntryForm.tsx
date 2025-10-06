import React, { useState } from 'react'
import { VaultEntry } from '../lib/types'
import { useVaultStore } from '../state/vaultStore'

export default function EntryForm({ editing, onDone }: { editing?: VaultEntry, onDone: () => void }) {
  const add = useVaultStore(s => s.addEntry)
  const update = useVaultStore(s => s.updateEntry)
  const [system, setSystem] = useState(editing?.system || '')
  const [url, setUrl] = useState(editing?.url || '')
  const [purpose, setPurpose] = useState(editing?.purpose || '')
  const [username, setUsername] = useState(editing?.username || '')
  const [password, setPassword] = useState(editing?.password || '')
  const [tags, setTags] = useState(editing?.tags.join(', ') || '')

  const save = async () => {
    const payload = {
      system, url, purpose, username, password,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean)
    }
    if (editing) await update(editing.id, payload as any)
    else await add(payload as any)
    onDone()
  }

  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">Sistema/Site<input value={system} onChange={e=>setSystem(e.target.value)} className="rounded border p-2" /></label>
        <label className="flex flex-col gap-1">URL (opcional)<input value={url} onChange={e=>setUrl(e.target.value)} className="rounded border p-2" /></label>
        <label className="flex flex-col gap-1 md:col-span-2">Para que serve<textarea value={purpose} onChange={e=>setPurpose(e.target.value)} className="rounded border p-2" /></label>
        <label className="flex flex-col gap-1">Usuário/Login<input value={username} onChange={e=>setUsername(e.target.value)} className="rounded border p-2" /></label>
        <label className="flex flex-col gap-1">Senha<input value={password} onChange={e=>setPassword(e.target.value)} className="rounded border p-2" type="password" /></label>
        <label className="flex flex-col gap-1 md:col-span-2">Tags/Departamento<input value={tags} onChange={e=>setTags(e.target.value)} className="rounded border p-2" placeholder="TI, Comercial, Marketing" /></label>
      </div>
      <div className="mt-3 flex gap-2">
        <button className="px-4 py-2 rounded bg-canaaGreen text-white" onClick={save}>Salvar</button>
        <button className="px-4 py-2 rounded border" onClick={onDone}>Cancelar</button>
      </div>
    </div>
  )
}