# 🚀 HVAC System — Guia de Deploy no Railway

## O que você vai precisar
- Conta no GitHub (gratuita): https://github.com
- Conta no Railway (gratuita): https://railway.app
- Os arquivos desta pasta

---

## PASSO 1 — Criar conta no GitHub

1. Acesse https://github.com e clique em **Sign up**
2. Crie sua conta (é gratuito)
3. Confirme o e-mail

---

## PASSO 2 — Criar repositório no GitHub

1. No GitHub, clique em **New repository** (botão verde)
2. Nome do repositório: `hvac-system`
3. Deixe como **Private** (privado)
4. Clique em **Create repository**

---

## PASSO 3 — Fazer upload dos arquivos

### Opção A — Pelo site do GitHub (mais fácil)
1. Na página do repositório, clique em **uploading an existing file**
2. Arraste TODOS os arquivos desta pasta para a tela
3. Clique em **Commit changes**

### Opção B — Pelo terminal (Windows)
```bash
# Instale o Git: https://git-scm.com/download/win
# Depois abra o CMD na pasta hvac-backend e execute:

git init
git add .
git commit -m "primeiro commit"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/hvac-system.git
git push -u origin main
```

---

## PASSO 4 — Criar conta no Railway

1. Acesse https://railway.app
2. Clique em **Login with GitHub**
3. Autorize o acesso

---

## PASSO 5 — Criar o projeto no Railway

1. No Railway, clique em **New Project**
2. Escolha **Deploy from GitHub repo**
3. Selecione o repositório `hvac-system`
4. Railway vai detectar o Node.js automaticamente ✅

---

## PASSO 6 — Adicionar banco de dados PostgreSQL

1. No projeto Railway, clique em **+ New**
2. Escolha **Database → Add PostgreSQL**
3. O banco é criado automaticamente ✅

---

## PASSO 7 — Configurar variáveis de ambiente

1. Clique no serviço do seu backend (não no banco)
2. Vá em **Variables**
3. Adicione estas variáveis:

| Variável | Valor |
|---|---|
| `DATABASE_URL` | Clique em `${{Postgres.DATABASE_URL}}` para preencher automaticamente |
| `JWT_SECRET` | Crie uma senha longa: ex: `hvac2026sistemaseguro123xpto` |
| `NODE_ENV` | `production` |

---

## PASSO 8 — Deploy automático

- Assim que salvar as variáveis, o Railway faz o deploy automaticamente
- Aguarde 2-3 minutos
- Clique em **Settings → Domains → Generate Domain**
- Você vai receber uma URL como: `https://hvac-system-production.up.railway.app`

---

## PASSO 9 — Testar o sistema

Acesse a URL gerada no navegador. O painel web vai aparecer!

**Login padrão:**
- E-mail: `admin@hvac.com`
- Senha: `admin123`

⚠️ **Troque a senha após o primeiro acesso!**

---

## PASSO 10 — Compartilhar com os técnicos

Envie a URL para os técnicos acessarem pelo celular:
```
https://hvac-system-production.up.railway.app
```

---

## Estrutura dos arquivos

```
hvac-backend/
├── src/
│   ├── index.js              ← Servidor principal
│   ├── middleware/
│   │   └── auth.js           ← Autenticação JWT
│   └── routes/
│       ├── auth.js           ← Login / Registro
│       ├── clientes.js       ← API de clientes
│       ├── tecnicos.js       ← API de técnicos
│       ├── equipamentos.js   ← API de equipamentos
│       └── os.js             ← API de ordens de serviço
├── config/
│   └── database.js           ← Conexão PostgreSQL
├── public/
│   └── index.html            ← Painel web (coloque aqui o hvac_sistema_v3.html)
├── package.json
├── Procfile
└── .env.example
```

---

## API — Endpoints disponíveis

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/registro` | Criar usuário |
| GET | `/api/clientes` | Listar clientes |
| POST | `/api/clientes` | Criar cliente |
| PUT | `/api/clientes/:id` | Atualizar cliente |
| DELETE | `/api/clientes/:id` | Excluir cliente |
| GET | `/api/tecnicos` | Listar técnicos |
| POST | `/api/tecnicos` | Criar técnico |
| GET | `/api/equipamentos` | Listar equipamentos |
| POST | `/api/equipamentos` | Criar equipamento |
| GET | `/api/os` | Listar OS |
| POST | `/api/os` | Criar OS |
| PUT | `/api/os/:id` | Atualizar OS |
| PATCH | `/api/os/:id/checklist` | Atualizar checklist |
| PATCH | `/api/os/:id/medicoes` | Salvar medições |

---

## Custo estimado no Railway

| Plano | Custo | Recomendado para |
|---|---|---|
| Hobby (gratuito) | $0/mês | Testes |
| Pro | ~$5 USD/mês (~R$25) | Uso em produção ✅ |

---

## Precisa de ajuda?

Me chame no Claude com a mensagem:
**"Preciso de ajuda com o passo X do deploy"**

Estarei aqui para te orientar! 😊
