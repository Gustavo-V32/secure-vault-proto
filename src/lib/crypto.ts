import { EncryptedVault, KDFParams } from './types'

function b64ToArrayBuffer(b64: string) {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes.buffer
}
function arrayBufferToB64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

export async function deriveKey(password: string, kdf: KDFParams): Promise<CryptoKey> {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  )
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: b64ToArrayBuffer(kdf.saltB64),
      iterations: kdf.iterations,
      hash: kdf.hash
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

export async function encryptJSON(obj: unknown, key: CryptoKey): Promise<{ ivB64: string, cipherB64: string }> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const enc = new TextEncoder()
  const data = enc.encode(JSON.stringify(obj))
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data)
  return { ivB64: arrayBufferToB64(iv), cipherB64: arrayBufferToB64(cipher) }
}

export async function decryptJSON<T>(ivB64: string, cipherB64: string, key: CryptoKey): Promise<T> {
  const iv = b64ToArrayBuffer(ivB64)
  const cipher = b64ToArrayBuffer(cipherB64)
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, cipher)
  const dec = new TextDecoder()
  return JSON.parse(dec.decode(plain)) as T
}

export function makeKDF(iterations = 310000): KDFParams {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const b64 = (buf: Uint8Array) => btoa(String.fromCharCode(...buf))
  return { algo: 'PBKDF2', saltB64: b64(salt), iterations, hash: 'SHA-256' }
}

export async function exportEncryptedBlob(vault: EncryptedVault | null): Promise<Blob> {
  if (!vault) throw new Error('Vault vazio')
  const payload = JSON.stringify(vault, null, 2)
  return new Blob([payload], { type: 'application/json' })
}