import { get, set, del } from 'idb-keyval'
import { AccountMeta, EncryptedVault } from './types'

const ACCOUNT_KEY = 'canaa_vault_account'
const VAULT_KEY = 'canaa_vault_encrypted'
const LOCKOUT_KEY = 'canaa_vault_lockout'

export async function saveAccount(meta: AccountMeta) {
  await set(ACCOUNT_KEY, meta)
}
export async function loadAccount(): Promise<AccountMeta | undefined> {
  return get(ACCOUNT_KEY)
}
export async function saveEncryptedVault(v: EncryptedVault) {
  await set(VAULT_KEY, v)
}
export async function loadEncryptedVault(): Promise<EncryptedVault | undefined> {
  return get(VAULT_KEY)
}
export async function wipeAll() {
  await del(ACCOUNT_KEY)
  await del(VAULT_KEY)
  await del(LOCKOUT_KEY)
}

export async function getLockout(): Promise<{ fails: number; until?: number } | undefined> {
  return get(LOCKOUT_KEY)
}
export async function setLockout(v: { fails: number; until?: number }) {
  await set(LOCKOUT_KEY, v)
}