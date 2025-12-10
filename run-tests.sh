#!/bin/bash

echo "🚀 Iniciando testes das regras do Firestore..."
echo ""
echo "Opção 1: Executar com emulador (recomendado)"
echo "  Terminal 1: npm run emulator:start"
echo "  Terminal 2: npm run test:rules"
echo ""
echo "Opção 2: Executar tudo de uma vez"
echo "  npm run test:rules:emulator"
echo ""
echo "Escolhendo opção 2 (automática)..."
echo ""

npm run test:rules:emulator

