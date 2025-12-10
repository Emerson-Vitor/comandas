# 🧪 Como Testar as Regras de Segurança do Firestore

## Método 1: Teste Manual no Firebase Console

### 1. Acesse o Firebase Console
- Vá para: https://console.firebase.google.com
- Selecione seu projeto
- Vá em **Firestore Database** → **Regras**
- Clique em **Simulador de regras**

### 2. Teste cada cenário:

#### ✅ Teste 1: Admin pode criar produto
```
Localização: artifacts/{appId}/public/data/products/prod1
Operação: write (create)
Autenticação: Sim (UID: admin1)
Dados do usuário: { email: "admin@test.com", role: "admin" }
Resultado esperado: ✅ Permitido
```

#### ❌ Teste 2: Cliente NÃO pode criar produto
```
Localização: artifacts/{appId}/public/data/products/prod1
Operação: write (create)
Autenticação: Sim (UID: client1)
Dados do usuário: { email: "client@test.com", role: "client" }
Resultado esperado: ❌ Negado
```

#### ✅ Teste 3: Garçom pode criar comanda
```
Localização: artifacts/{appId}/public/data/comandas/comanda1
Operação: write (create)
Autenticação: Sim (UID: waiter1)
Dados do usuário: { email: "waiter@test.com", role: "waiter" }
Resultado esperado: ✅ Permitido
```

#### ❌ Teste 4: Cliente NÃO pode criar comanda
```
Localização: artifacts/{appId}/public/data/comandas/comanda1
Operação: write (create)
Autenticação: Sim (UID: client1)
Dados do usuário: { email: "client@test.com", role: "client" }
Resultado esperado: ❌ Negado
```

#### ✅ Teste 5: Qualquer um pode ler produtos
```
Localização: artifacts/{appId}/public/data/products/prod1
Operação: read
Autenticação: Não
Resultado esperado: ✅ Permitido
```

#### ✅ Teste 6: Admin pode atualizar role
```
Localização: artifacts/{appId}/public/data/users/user1
Operação: write (update)
Autenticação: Sim (UID: admin1)
Dados do usuário: { email: "admin@test.com", role: "admin" }
Resultado esperado: ✅ Permitido
```

#### ❌ Teste 7: Cliente NÃO pode atualizar role de outros
```
Localização: artifacts/{appId}/public/data/users/user2
Operação: write (update)
Autenticação: Sim (UID: client1)
Dados do usuário: { email: "client@test.com", role: "client" }
Resultado esperado: ❌ Negado
```

## Método 2: Teste com Firebase CLI (Recomendado)

### 1. Instalar Firebase CLI
```bash
npm install -g firebase-tools
```

### 2. Fazer login
```bash
firebase login
```

### 3. Inicializar Firebase no projeto (se ainda não fez)
```bash
firebase init firestore
```

### 4. Executar testes locais
```bash
firebase emulators:start --only firestore
```

### 5. Em outro terminal, executar os testes
```bash
npm test
```

## 📋 Checklist de Testes

### Produtos
- [ ] ✅ Qualquer um pode ler produtos
- [ ] ❌ Cliente não pode criar produtos
- [ ] ❌ Garçom não pode criar produtos
- [ ] ❌ Cozinha não pode criar produtos
- [ ] ✅ Admin pode criar produtos
- [ ] ✅ Admin pode atualizar produtos
- [ ] ✅ Admin pode deletar produtos

### Comandas
- [ ] ✅ Qualquer um pode ler comandas
- [ ] ❌ Cliente não pode criar comandas
- [ ] ❌ Cozinha não pode criar comandas
- [ ] ✅ Garçom pode criar comandas
- [ ] ✅ Admin pode criar comandas
- [ ] ✅ Garçom pode atualizar comandas
- [ ] ✅ Admin pode atualizar comandas
- [ ] ❌ Garçom não pode deletar comandas
- [ ] ✅ Admin pode deletar comandas

### Usuários/Roles
- [ ] ✅ Usuário pode ler seu próprio documento
- [ ] ❌ Usuário não pode ler documentos de outros
- [ ] ✅ Admin pode ler qualquer documento
- [ ] ✅ Usuário pode criar seu próprio documento (primeira vez)
- [ ] ❌ Usuário não pode atualizar role de outros
- [ ] ✅ Admin pode atualizar roles
- [ ] ✅ Admin pode deletar usuários

### Alertas de Mesa
- [ ] ✅ Qualquer um pode ler alertas
- [ ] ✅ Qualquer um pode criar alertas
- [ ] ❌ Cliente não pode atualizar alertas
- [ ] ✅ Garçom pode atualizar alertas
- [ ] ✅ Admin pode atualizar alertas

### Configurações
- [ ] ✅ Autenticados podem ler configurações
- [ ] ❌ Não-admin não pode escrever configurações
- [ ] ✅ Admin pode escrever configurações

## ⚠️ Importante

1. **Substitua `{appId}` pelo seu appId real** nos testes
2. **Crie os documentos de usuário primeiro** antes de testar as regras
3. **Use o Simulador de Regras** do Firebase Console para testes rápidos
4. **Teste todos os cenários** antes de publicar em produção

## 🔍 Como Verificar se as Regras Estão Funcionando

1. Tente criar um produto como cliente → Deve falhar
2. Tente criar um produto como admin → Deve funcionar
3. Tente criar uma comanda como cliente → Deve falhar
4. Tente criar uma comanda como garçom → Deve funcionar
5. Tente atualizar role como cliente → Deve falhar
6. Tente atualizar role como admin → Deve funcionar

Se todos os testes passarem, suas regras estão funcionando corretamente! 🎉

