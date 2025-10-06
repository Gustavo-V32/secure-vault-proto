import React, { useEffect, useState } from 'react'
import Header from './Header'
import SearchBar from './SearchBar'
import TagFilter from './TagFilter'
import EntryList from './EntryList'
import EntryForm from './EntryForm'
import { useVaultStore } from '../state/vaultStore'

export default function Dashboard() {
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const exportEnc = useVaultStore(s => s.exportEncrypted)
  const bootstrap = useVaultStore(s => s.bootstrap)
  const data = useVaultStore(s => s.data)
  const touch = useVaultStore(s => s.touch)

  useEffect(() => { bootstrap() }, [])
  useEffect(() => {
    const id = setInterval(() => touch(), 30_000)
    return () => clearInterval(id)
  }, [touch])

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-6xl mx-auto p-4 space-y-4">
        <section className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white p-4 border shadow-sm">
            <div className="text-sm text-gray-500">Total de senhas</div>
            <div className="text-2xl font-semibold">{data?.entries.length || 0}</div>
          </div>
          <div className="rounded-2xl bg-white p-4 border shadow-sm">
            <div className="text-sm text-gray-500">Tags únicas</div>
            <div className="text-2xl font-semibold">{new Set((data?.entries||[]).flatMap(e=>e.tags)).size}</div>
          </div>
          <div className="rounded-2xl bg-white p-4 border shadow-sm">
            <div className="text-sm text-gray-500">Equipes</div>
            <div className="text-2xl font-semibold">{data?.teams.length || 0}</div>
          </div>
          <div className="rounded-2xl bg-white p-4 border shadow-sm">
            <div className="text-sm text-gray-500">Última atualização</div>
            <div className="text-2xl font-semibold">{data?.entries[0]?.updatedAt ? new Date(data!.entries[0].updatedAt).toLocaleString() : '—'}</div>
          </div>
        </section>

        <section className="flex gap-3">
          <div className="flex-1"><SearchBar /></div>
          <TagFilter />
          <button className="px-4 py-2 rounded bg-canaaBlue text-white" onClick={()=>{setEditing(null); setShowForm(true)}}>Novo registro</button>
          <button className="px-4 py-2 rounded border" onClick={()=>exportEnc()}>Exportar cofre</button>
          <ImportButton />
        </section>

        {showForm && <EntryForm editing={editing || undefined} onDone={()=>setShowForm(false)} />}

        <EntryList onEdit={(e)=>{ setEditing(e); setShowForm(true) }} />
      </main>
    </div>
  )
}

function ImportButton() {
  const importEnc = useVaultStore(s => s.importEncrypted)
  const [master, setMaster] = useState('')
  const onFile = async (file: File) => {
    const txt = await file.text()
    await importEnc(txt, master)
    alert('Cofre importado com sucesso. Faça login novamente se necessário.')
  }
  return (
    <div className="flex items-center gap-2">
      <input type="file" accept="application/json" onChange={e => e.target.files && onFile(e.target.files[0])} />
      <input className="rounded border p-2" type="password" placeholder="Senha mestra para importação" value={master} onChange={e=>setMaster(e.target.value)} />
    </div>
  )
}