# 🚀 Guia de Deploy no Vercel

## Pré-requisitos

1. **Conta no Vercel**: Acesse [vercel.com](https://vercel.com) e crie uma conta (pode usar GitHub, GitLab ou email)
2. **Projeto no Git**: Seu código precisa estar em um repositório Git (GitHub, GitLab ou Bitbucket)

---

## 📋 Método 1: Deploy via Interface Web (Recomendado)

### Passo 1: Preparar o Repositório
1. Certifique-se de que seu código está commitado e enviado para o Git:
   ```bash
   git add .
   git commit -m "Preparando para deploy"
   git push origin main
   ```

### Passo 2: Conectar ao Vercel
1. Acesse [vercel.com](https://vercel.com) e faça login
2. Clique em **"Add New..."** → **"Project"**
3. Conecte seu repositório (GitHub/GitLab/Bitbucket)
4. Selecione o repositório `controle-comanda`

### Passo 3: Configurar o Projeto
O Vercel detecta automaticamente projetos Vite, mas você pode verificar:

- **Framework Preset**: Vite (deve detectar automaticamente)
- **Root Directory**: `./` (raiz do projeto)
- **Build Command**: `npm run build` (já está no package.json)
- **Output Directory**: `dist` (padrão do Vite)
- **Install Command**: `npm install`

### Passo 4: Configurar Variáveis de Ambiente
**IMPORTANTE**: Configure as variáveis de ambiente do Firebase:

1. Na tela de configuração do projeto, role até **"Environment Variables"**
2. Adicione cada variável:

   ```
   VITE_FIREBASE_API_KEY = sua-api-key
   VITE_FIREBASE_AUTH_DOMAIN = seu-auth-domain
   VITE_FIREBASE_PROJECT_ID = seu-project-id
   VITE_FIREBASE_STORAGE_BUCKET = seu-storage-bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID = seu-messaging-sender-id
   VITE_FIREBASE_APP_ID = seu-app-id
   VITE_APP_ID = seu-app-id (se necessário)
   ```

3. **Aplique para**: Production, Preview e Development

### Passo 5: Deploy
1. Clique em **"Deploy"**
2. Aguarde o build (geralmente 1-3 minutos)
3. Quando terminar, você receberá uma URL: `https://seu-projeto.vercel.app`

---

## 📋 Método 2: Deploy via CLI (Linha de Comando)

### Passo 1: Instalar Vercel CLI
```bash
npm install -g vercel
```

### Passo 2: Fazer Login
```bash
vercel login
```

### Passo 3: Configurar Variáveis de Ambiente
Crie um arquivo `.env.production` na raiz do projeto (ou configure via CLI):

```bash
# Configure as variáveis via CLI
vercel env add VITE_FIREBASE_API_KEY
vercel env add VITE_FIREBASE_AUTH_DOMAIN
vercel env add VITE_FIREBASE_PROJECT_ID
vercel env add VITE_FIREBASE_STORAGE_BUCKET
vercel env add VITE_FIREBASE_MESSAGING_SENDER_ID
vercel env add VITE_FIREBASE_APP_ID
vercel env add VITE_APP_ID
```

### Passo 4: Deploy
```bash
# Deploy de produção
vercel --prod

# Ou apenas deploy de preview (teste)
vercel
```

---

## ⚙️ Configurações Adicionais (Opcional)

### Criar arquivo `vercel.json` (se necessário)
Se precisar de configurações especiais, crie um arquivo `vercel.json` na raiz:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

**Nota**: O Vercel geralmente detecta Vite automaticamente, então esse arquivo pode não ser necessário.

---

## 🔄 Deploys Automáticos

Após o primeiro deploy:
- **Cada push para `main`** → Deploy automático de produção
- **Pull Requests** → Deploy de preview automático
- **Outros branches** → Deploy de preview

---

## 🐛 Troubleshooting (Solução de Problemas)

### Erro: "Build failed"
- Verifique se todas as variáveis de ambiente estão configuradas
- Verifique os logs de build no dashboard do Vercel
- Teste o build localmente: `npm run build`

### Erro: "Module not found"
- Verifique se todas as dependências estão no `package.json`
- Execute `npm install` localmente para garantir que tudo está correto

### Erro: "Firebase not initialized"
- Verifique se todas as variáveis `VITE_FIREBASE_*` estão configuradas
- Certifique-se de que os valores estão corretos

### Página em branco após deploy
- Verifique se o `outputDirectory` está correto (`dist`)
- Verifique os logs do console do navegador
- Certifique-se de que o Firebase está configurado corretamente

---

## 📝 Checklist Final

Antes de fazer deploy, certifique-se de:

- [ ] Código commitado e enviado para o Git
- [ ] Todas as variáveis de ambiente configuradas no Vercel
- [ ] Build local funciona: `npm run build`
- [ ] Teste local funciona: `npm run dev`
- [ ] Firebase configurado corretamente
- [ ] Regras de segurança do Firestore configuradas

---

## 🔗 Links Úteis

- [Documentação Vercel](https://vercel.com/docs)
- [Vite + Vercel](https://vercel.com/guides/deploying-vitejs-to-vercel)
- [Variáveis de Ambiente Vercel](https://vercel.com/docs/concepts/projects/environment-variables)

---

## 💡 Dica Extra

Você pode configurar um domínio personalizado depois:
1. Vá em **Settings** → **Domains**
2. Adicione seu domínio
3. Configure o DNS conforme as instruções

