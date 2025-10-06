import { exportEncryptedBlob } from './crypto'
import { loadEncryptedVault } from './storage'

export async function exportVaultFile() {
  const vault = await loadEncryptedVault()
  const blob = await exportEncryptedBlob(vault ?? null)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `canaa-vault-${new Date().toISOString().slice(0,10)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}