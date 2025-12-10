# Controle de Comanda

Sistema completo de controle de comandas para bares e restaurantes, desenvolvido com React, TypeScript e Vite.

## 🚀 Funcionalidades

- **Admin**: Gerenciamento de produtos e visualização de estatísticas
- **Garçom**: Criação e gerenciamento de comandas por mesa
- **Cozinha**: Visualização e atualização de status dos pedidos (KDS)
- **Cliente**: Acompanhamento em tempo real dos pedidos

## 🛠️ Tecnologias

- React 18
- TypeScript
- Vite
- Firebase (Firestore & Authentication)
- Tailwind CSS
- Lucide React (ícones)

## 📦 Instalação

1. Instale as dependências:
```bash
npm install
```

2. Configure o Firebase:
   - Crie um arquivo `.env` na raiz do projeto
   - Adicione suas credenciais do Firebase:
   ```
   VITE_FIREBASE_API_KEY=sua-api-key
   VITE_FIREBASE_AUTH_DOMAIN=seu-auth-domain
   VITE_FIREBASE_PROJECT_ID=seu-project-id
   VITE_FIREBASE_STORAGE_BUCKET=seu-storage-bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=seu-messaging-sender-id
   VITE_FIREBASE_APP_ID=seu-app-id
   VITE_APP_ID=default-app-id
   ```

3. Execute o projeto em desenvolvimento:
```bash
npm run dev
```

4. Para build de produção:
```bash
npm run build
```

## 📁 Estrutura do Projeto

```
controle-comanda/
├── src/
│   ├── components/       # Componentes reutilizáveis
│   │   ├── RoleSwitcher.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── ClientStatusStepper.tsx
│   │   └── ComandaDetail.tsx
│   ├── pages/            # Páginas/Views principais
│   │   ├── AdminView.tsx
│   │   ├── WaiterView.tsx
│   │   ├── KitchenView.tsx
│   │   └── ClientView.tsx
│   ├── types/            # Definições TypeScript
│   │   └── index.ts
│   ├── utils/            # Funções utilitárias
│   │   └── formatCurrency.ts
│   ├── config/           # Configurações
│   │   └── firebase.ts
│   ├── App.tsx           # Componente principal
│   ├── main.tsx          # Entry point
│   └── index.css         # Estilos globais
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## 🔥 Firebase Setup

O projeto utiliza Firebase Firestore para armazenamento de dados. Certifique-se de:

1. Criar um projeto no Firebase Console
2. Habilitar Firestore Database
3. Configurar regras de segurança adequadas
4. Habilitar Authentication (modo anônimo ou custom token)
5. Adicionar as credenciais no arquivo `.env`

## 📝 Licença

Este projeto é de código aberto e está disponível sob a licença MIT.

