import React, { useEffect, useState } from 'react'
import { useVaultStore } from '../state/vaultStore'
import logo from '../assets/logo-canaa.svg'
import { validatePasswordPolicy } from '../lib/validation'

export default function Login() {
  const [mode, setMode] = useState<'login'|'register'>('login')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [issues, setIssues] = useState<string[]>([])
  const register = useVaultStore(s => s.register)
  const unlock = useVaultStore(s => s.unlock)
  const bootstrap = useVaultStore(s => s.bootstrap)
  const meta = useVaultStore(s => s.meta)

  useEffect(() => { bootstrap() }, [])
  useEffect(() => { setEmail(meta?.email || '') }, [meta])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (mode === 'register') {
        const policy = {
          minLength: 12, requireUpper: true, requireLower: true,
          requireNumber: true, requireSymbol: true
        }
        const errs = validatePasswordPolicy(pw, policy)
        if (pw !== pw2) errs.push('As senhas não coincidem')
        setIssues(errs)
        if (errs.length) return
        await register(email, pw)
      } else {
        await unlock(pw)
      }
    } catch (err: any) {
      alert(err.message || 'Falha')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-canaaBlue/10 to-canaaGreen/10">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg border">
        <div className="flex justify-center">
          <img src={logo} alt="Canaã Telecom" className="h-10" />
        </div>
        <h1 className="mt-4 text-center text-xl font-semibold">{mode === 'login' ? 'Desbloquear Cofre' : 'Criar Cofre'}</h1>
        <form className="mt-4 space-y-3" onSubmit={submit}>
          {mode === 'register' && (
            <label className="flex flex-col gap-1 text-sm">E-mail
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="rounded border p-2" required />
            </label>
          )}
          <label className="flex flex-col gap-1 text-sm">{mode==='register' ? 'Senha Mestra' : 'Senha Mestra'}
            <input type="password" value={pw} onChange={e=>setPw(e.target.value)} className="rounded border p-2" required />
          </label>
          {mode==='register' && (
            <label className="flex flex-col gap-1 text-sm">Confirmar Senha
              <input type="password" value={pw2} onChange={e=>setPw2(e.target.value)} className="rounded border p-2" required />
            </label>
          )}
          {issues.length > 0 && (
            <div className="rounded border border-red-300 bg-red-50 p-2 text-sm text-red-700">
              <div className="font-semibold mb-1">Corrija:</div>
              <ul className="list-disc ml-5">{issues.map((i,idx)=><li key={idx}>{i}</li>)}</ul>
            </div>
          )}
          <button className="w-full rounded bg-canaaBlue text-white py-2">{mode==='login' ? 'Desbloquear' : 'Criar Cofre'}</button>
        </form>
        <div className="mt-4 text-center">
          {mode==='login' ? (
            <button className="text-sm text-canaaBlue underline" onClick={()=>setMode('register')}>Primeiro acesso? Criar cofre</button>
          ) : (
            <button className="text-sm text-canaaBlue underline" onClick={()=>setMode('login')}>Já tenho cofre</button>
          )}
        </div>
        <p className="mt-4 text-xs text-gray-500 text-center">Aviso: Dados são cifrados no navegador (AES‑GCM) com chave derivada da senha mestra (PBKDF2). Guarde sua senha: não há como recuperá-la.</p>
      </div>
    </div>
  )
}