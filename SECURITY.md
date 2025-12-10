# 🔒 Segurança do Sistema

## ⚠️ IMPORTANTE: Configuração de Segurança

Este sistema possui **duas camadas de segurança**:

### 1. Front-end (React)
- Verificação de roles no código React
- Controle de acesso à interface baseado em roles
- **⚠️ NÃO É SEGURO** - pode ser contornado no navegador

### 2. Back-end (Firestore Security Rules) ⭐ **OBRIGATÓRIO**
- Regras de segurança do Firestore
- Validação no servidor do Firebase
- **✅ SEGURO** - não pode ser contornado

## 📋 Como Configurar as Regras do Firestore

### Passo 1: Acessar o Firebase Console
1. Vá para [Firebase Console](https://console.firebase.google.com)
2. Selecione seu projeto
3. No menu lateral, vá em **Firestore Database**
4. Clique na aba **Regras**

### Passo 2: Copiar as Regras
1. Abra o arquivo `firestore.rules` deste projeto
2. Copie todo o conteúdo
3. Cole no editor de regras do Firebase Console

### Passo 3: Publicar as Regras
1. Clique em **Publicar**
2. Aguarde a confirmação

## 🔐 Regras de Segurança Implementadas

### **Produtos**
- ✅ **Leitura**: Todos podem ler (cardápio público)
- ✅ **Criação/Atualização/Exclusão**: Apenas Admin

### **Comandas**
- ✅ **Leitura**: Todos podem ler (clientes precisam ver status)
- ✅ **Criação**: Apenas Garçom e Admin
- ✅ **Atualização**: Apenas Garçom e Admin
- ✅ **Exclusão**: Apenas Admin

### **Usuários/Roles**
- ✅ **Leitura**: Usuário pode ler seu próprio documento ou Admin pode ler qualquer um
- ✅ **Criação**: Usuário pode criar seu próprio documento na primeira vez
- ✅ **Atualização de Role**: Apenas Admin
- ✅ **Exclusão**: Apenas Admin

### **Alertas de Mesa**
- ✅ **Leitura**: Todos podem ler
- ✅ **Criação**: Todos podem criar (clientes anônimos também)
- ✅ **Atualização/Exclusão**: Apenas Garçom e Admin

### **Configurações**
- ✅ **Leitura**: Todos autenticados
- ✅ **Escrita**: Apenas Admin

## ⚠️ Avisos Importantes

1. **SEM AS REGRAS DO FIRESTORE, O SISTEMA NÃO É SEGURO!**
   - Qualquer pessoa pode modificar dados diretamente
   - Qualquer pessoa pode se tornar admin
   - Qualquer pessoa pode deletar dados

2. **As regras precisam ser configuradas no Firebase Console**
   - O arquivo `firestore.rules` é apenas um template
   - Você DEVE copiar e colar no Firebase Console

3. **Teste as regras após configurar**
   - Tente acessar como diferentes roles
   - Verifique se as permissões estão corretas

## 🧪 Como Testar

### Teste 1: Admin
- ✅ Deve conseguir criar/editar/deletar produtos
- ✅ Deve conseguir atualizar roles de usuários
- ✅ Deve conseguir fazer tudo que garçom e cozinha fazem

### Teste 2: Garçom
- ✅ Deve conseguir criar/atualizar comandas
- ✅ NÃO deve conseguir criar/editar produtos
- ✅ NÃO deve conseguir atualizar roles

### Teste 3: Cozinha
- ✅ Deve conseguir ler comandas
- ✅ Deve conseguir atualizar status dos itens (preparing, ready)
- ✅ NÃO deve conseguir criar comandas
- ✅ NÃO deve conseguir fechar comandas

### Teste 4: Cliente
- ✅ Deve conseguir ler comandas (apenas a sua)
- ✅ Deve conseguir criar alertas de mesa
- ✅ NÃO deve conseguir criar/editar comandas
- ✅ NÃO deve conseguir ver outras comandas

## 📝 Notas Técnicas

- As regras usam `getUserRole()` que busca a role do usuário no documento `/artifacts/{appId}/public/data/users/{userId}`
- O `appId` deve ser configurado no código (atualmente em `src/config/firebase.ts`)
- As regras são validadas no servidor do Firebase, não podem ser contornadas

## 🚨 Se Algo Não Funcionar

1. Verifique se as regras foram publicadas no Firebase Console
2. Verifique se o `appId` está correto
3. Verifique se os usuários têm documentos na coleção `users` com a role correta
4. Verifique os logs do Firebase Console para erros de permissão

