# Canaã Secure Vault – Protótipo (100% client-side)

**Objetivo**: Cofre de senhas com criptografia no cliente via WebCrypto (AES‑GCM), chave derivada por PBKDF2. Dados persistidos em IndexedDB.

## Rodar localmente
```bash
# Pré-requisitos: Node 18+
npm i
npm run dev
# Abra http://localhost:5173
```

## Build e Deploy (GitHub Pages)
1. Crie um repositório e faça commit.
2. `npm run build`
3. Publique o conteúdo de `dist/`. Ex.: `npm i -D gh-pages && npm run deploy:gh`.
4. Configure Pages para a branch `gh-pages`.

## Segurança
- Criptografia: AES‑GCM 256 no cliente.
- KDF: PBKDF2‑SHA256 com ~310k iterações (ajuste conforme performance).
- Lockout após tentativas falhas.
- Exportação/Importação: JSON **cifrado** contendo {version, kdf, ivB64, cipherB64}.
- **Não há recuperação de senha**: guarde a senha mestra.

## Próximos passos (migração para backend)
- SSO/RBAC, logs de auditoria, cofres por equipe, 2FA TOTP, políticas centralizadas.
- Ver `../secure-vault-backend` e `../compose-vaultwarden-prod`.