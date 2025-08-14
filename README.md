# Rádio Habblive — Player Externo

Next.js 14 + App Router + Tailwind + TypeScript. API própria com 3 estratégias:
1) `status.php` (se não exigir auth)  
2) Shoutcast v1 (`7.html`)  
3) Raspagem autenticada no painel (Puppeteer Core + @sparticuz/chromium)

## Como usar

### 1. Instalar deps
```bash
npm i
# ou yarn / pnpm
```

### 2. Configurar variáveis
Crie `.env.local` baseado em `.env.example`.

### 3. Rodar local
```bash
npm run dev
```

### 4. Deploy na Vercel
- Crie o projeto.
- Adicione as variáveis do `.env.local` em **Settings → Environment Variables**.
- Faça o deploy.

A rota **/api/status** faz cache de 15s e retorna:
```json
{
  "ouvintes": 0,
  "locutor": "—",
  "programacao": "—",
  "faixaAtual": "—",
  "historico": []
}
```
