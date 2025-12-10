# 🧪 Como Executar os Testes das Regras do Firestore

## Pré-requisitos

1. **Instalar Firebase CLI** (se ainda não tiver):
```bash
npm install -g firebase-tools
```

2. **Instalar dependências do projeto**:
```bash
npm install
```

## Executar os Testes

### Opção 1: Testes com Emulador (Recomendado)

```bash
# Iniciar emulador do Firestore
firebase emulators:start --only firestore

# Em outro terminal, executar os testes
npm run test:rules
```

### Opção 2: Testes Diretos (sem emulador)

```bash
npm run test:rules
```

## O que os Testes Verificam

✅ **Produtos:**
- Qualquer um pode ler produtos
- Cliente não pode criar produtos
- Admin pode criar produtos

✅ **Comandas:**
- Qualquer um pode ler comandas
- Garçom pode criar comandas
- Cliente não pode criar comandas

✅ **Usuários/Roles:**
- Usuário pode ler seu próprio documento
- Usuário não pode ler documentos de outros
- Admin pode ler qualquer documento
- Admin pode atualizar roles
- Cliente não pode atualizar roles de outros

✅ **Alertas:**
- Qualquer um pode criar alertas
- Garçom pode atualizar alertas

✅ **Configurações:**
- Admin pode escrever configurações
- Não-admin não pode escrever configurações

## Resultado Esperado

Se todos os testes passarem, você verá:
```
🎉 Todos os testes passaram!
```

Se algum teste falhar, você verá:
```
⚠️  Alguns testes falharam. Revise as regras.
```

## Troubleshooting

**Erro: "Cannot find module '@firebase/rules-unit-testing'"**
```bash
npm install --save-dev @firebase/rules-unit-testing
```

**Erro: "firebase: command not found"**
```bash
npm install -g firebase-tools
```

**Erro: "Project not found"**
- Certifique-se de que o `firebase.json` está configurado corretamente
- Verifique se as regras estão no arquivo `firestore.rules`

