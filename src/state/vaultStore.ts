import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { AccountMeta, EncryptedVault, VaultData, VaultEntry } from '../lib/types'
import { makeKDF, deriveKey, encryptJSON, decryptJSON } from '../lib/crypto'
import { saveAccount, loadAccount, saveEncryptedVault, loadEncryptedVault, getLockout, setLockout } from '../lib/storage'

interface State {
  unlocked: boolean
  email?: string
  meta?: AccountMeta
  key?: CryptoKey
  data?: VaultData
  query: string
  tagFilter: string
  inactivityMs: number
  lastActionAt?: number
  role: 'ADMIN' | 'USER'
}

interface Actions {
  bootstrap(): Promise<void>
  register(email: string, master: string): Promise<void>
  unlock(master: string): Promise<void>
  lock(): Promise<void>
  touch(): void
  addEntry(e: Omit<VaultEntry,'id'|'createdAt'|'updatedAt'>): Promise<void>
  updateEntry(id: string, patch: Partial<VaultEntry>): Promise<void>
  deleteEntry(id: string): Promise<void>
  setQuery(q: string): void
  setTagFilter(t: string): void
  exportEncrypted(): Promise<void>
  importEncrypted(json: string, master: string): Promise<void>
}

function newId() { return crypto.randomUUID() }

const initialData: VaultData = { entries: [], activity: [], teams: ['TI','Comercial','Marketing'] }

export const useVaultStore = create<State & Actions>()(devtools((set, get) => ({
  unlocked: false,
  query: '',
  tagFilter: '',
  inactivityMs: 10 * 60 * 1000, // 10 min
  role: 'ADMIN', // for prototype we allow admin features

  async bootstrap() {
    const meta = await loadAccount()
    const enc = await loadEncryptedVault()
    if (!meta || !enc) {
      // first time; nothing to do
      return
    }
    set({ meta, email: meta.email })
  },

  async register(email, master) {
    const policy = {
      minLength: 12, requireUpper: true, requireLower: true,
      requireNumber: true, requireSymbol: true, lockoutThreshold: 5
    }
    const kdf = makeKDF()
    const meta: AccountMeta = { email, kdf, createdAt: Date.now(), policy }
    const key = await deriveKey(master, kdf)
    const { ivB64, cipherB64 } = await encryptJSON(initialData, key)
    const enc: EncryptedVault = { version: 1, kdf, ivB64, cipherB64 }
    await saveAccount(meta)
    await saveEncryptedVault(enc)
    set({ meta, email, key, data: initialData, unlocked: true, lastActionAt: Date.now() })
  },

  async unlock(master) {
    const lock = await getLockout() || { fails: 0 }
    if (lock.until && Date.now() < lock.until) throw new Error('Muitas tentativas. Tente mais tarde.')

    const meta = await loadAccount()
    const enc = await loadEncryptedVault()
    if (!meta || !enc) throw new Error('Conta não encontrada. Registre-se.')

    try {
      const key = await deriveKey(master, meta.kdf)
      const data = await decryptJSON<VaultData>(enc.ivB64, enc.cipherB64, key)
      set({ meta, email: meta.email, key, data, unlocked: true, lastActionAt: Date.now() })
      await setLockout({ fails: 0 })
    } catch (e) {
      const fails = (lock.fails || 0) + 1
      let until = undefined
      if (fails >= meta.policy.lockoutThreshold) {
        until = Date.now() + 5 * 60 * 1000 // 5 min
      }
      await setLockout({ fails, until })
      throw new Error('Senha incorreta')
    }
  },

  async lock() {
    set({ unlocked: false, key: undefined, data: undefined, lastActionAt: undefined })
  },

  touch() {
    set({ lastActionAt: Date.now() })
    const s = get()
    if (s.lastActionAt && Date.now() - s.lastActionAt > s.inactivityMs) {
      set({ unlocked: false, key: undefined, data: undefined })
    }
  },

  async addEntry(e) {
    const s = get()
    if (!s.data || !s.key) return
    const entry: VaultEntry = { id: newId(), createdAt: Date.now(), updatedAt: Date.now(), ...e }
    const data = { ...s.data, entries: [entry, ...s.data.entries] }
    await persist(data, s.key)
    set({ data })
  },

  async updateEntry(id, patch) {
    const s = get()
    if (!s.data || !s.key) return
    const entries = s.data.entries.map(it => it.id === id ? { ...it, ...patch, updatedAt: Date.now() } : it)
    const data = { ...s.data, entries }
    await persist(data, s.key)
    set({ data })
  },

  async deleteEntry(id) {
    const s = get()
    if (!s.data || !s.key) return
    const entries = s.data.entries.filter(it => it.id !== id)
    const data = { ...s.data, entries }
    await persist(data, s.key)
    set({ data })
  },

  setQuery(q) { set({ query: q }) },
  setTagFilter(t) { set({ tagFilter: t }) },

  async exportEncrypted() {
    const enc = await loadEncryptedVault()
    const payload = JSON.stringify(enc, null, 2)
    const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `canaa-vault-${new Date().toISOString().slice(0,10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  },

  async importEncrypted(json, master) {
    const enc = JSON.parse(json) as EncryptedVault
    const meta = await loadAccount()
    if (!meta) throw new Error('Crie uma conta primeiro')
    // ensure we can decrypt with provided master
    const key = await deriveKey(master, enc.kdf)
    // throws if wrong
    await (await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Uint8Array.from(atob(enc.ivB64), c=>c.charCodeAt(0)) }, key, Uint8Array.from(atob(enc.cipherB64), c=>c.charCodeAt(0)))).byteLength
    await saveEncryptedVault(enc)
  }
})))

async function persist(data: VaultData, key: CryptoKey) {
  const { ivB64, cipherB64 } = await encryptJSON(data, key)
  const enc: EncryptedVault = { version: 1, kdf: (await import('../lib/storage')).loadAccount().then(()=>({} as any)) as unknown as any }
  // We cannot async-read meta here; so we fetch it directly:
  const meta = await (await import('../lib/storage')).loadAccount()
  if (!meta) throw new Error('Meta ausente')
  const payload: EncryptedVault = { version: 1, kdf: meta.kdf, ivB64, cipherB64 }
  await (await import('../lib/storage')).saveEncryptedVault(payload)
}