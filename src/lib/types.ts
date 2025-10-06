export type Role = 'ADMIN' | 'USER'

export interface VaultEntry {
  id: string
  system: string
  url?: string
  purpose: string
  username: string
  password: string
  tags: string[]
  createdAt: number
  updatedAt: number
}

export interface ActivityLog {
  at: number
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT' | 'IMPORT' | 'LOGIN' | 'LOGOUT' | 'COPY'
  meta?: Record<string, unknown>
}

export interface VaultData {
  entries: VaultEntry[]
  activity: ActivityLog[]
  teams: string[] // e.g., ['TI','Comercial','Marketing']
}

export interface KDFParams {
  algo: 'PBKDF2'
  saltB64: string
  iterations: number
  hash: 'SHA-256'
}

export interface EncryptedVault {
  version: 1
  kdf: KDFParams
  ivB64: string
  cipherB64: string
}

export interface AccountMeta {
  email: string
  kdf: KDFParams
  // could hold 2FA/TOTP config in future (encrypted inside vault)
  createdAt: number
  policy: {
    minLength: number
    requireUpper: boolean
    requireLower: boolean
    requireNumber: boolean
    requireSymbol: boolean
    lockoutThreshold: number
  }
}