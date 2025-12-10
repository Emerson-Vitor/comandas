const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const fs = require('fs');

const PROJECT_ID = 'controle-comanda-test';
const APP_ID = 'default-app-id'; // Ajuste conforme seu appId

let testEnv;

async function runTests() {
  console.log('🧪 Iniciando testes das regras do Firestore...\n');

  try {
    // Inicializar ambiente de teste
    // Tenta usar emulador se disponível, senão usa configuração padrão
    const firestoreConfig = {
      rules: fs.readFileSync('firestore.rules', 'utf8'),
    };
    
    // Se o emulador estiver rodando, usa ele
    if (process.env.FIRESTORE_EMULATOR_HOST) {
      const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
      firestoreConfig.host = host;
      firestoreConfig.port = parseInt(port);
    }
    
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: firestoreConfig,
    });

    console.log('✅ Ambiente de teste inicializado\n');

    let passed = 0;
    let failed = 0;

    // Teste 1: Qualquer um pode ler produtos
    try {
      await testEnv.clearFirestore();
      const unauthedDb = testEnv.unauthenticatedContext().firestore();
      await assertSucceeds(
        unauthedDb.collection(`artifacts/${APP_ID}/public/data/products`).doc('prod1').get()
      );
      console.log('✅ Teste 1: Qualquer um pode ler produtos - PASSOU');
      passed++;
    } catch (error) {
      console.log('❌ Teste 1: Qualquer um pode ler produtos - FALHOU');
      console.log('   Erro:', error.message);
      failed++;
    }

    // Teste 2: Cliente NÃO pode criar produtos
    try {
      await testEnv.clearFirestore();
      const clientDb = testEnv.authenticatedContext('client1', { email: 'client@test.com' }).firestore();
      await clientDb.collection(`artifacts/${APP_ID}/public/data/users`).doc('client1').set({
        email: 'client@test.com',
        role: 'client'
      });
      await assertFails(
        clientDb.collection(`artifacts/${APP_ID}/public/data/products`).doc('prod1').set({
          name: 'Teste',
          price: 10,
          category: 'Bebida'
        })
      );
      console.log('✅ Teste 2: Cliente NÃO pode criar produtos - PASSOU');
      passed++;
    } catch (error) {
      console.log('❌ Teste 2: Cliente NÃO pode criar produtos - FALHOU');
      console.log('   Erro:', error.message);
      failed++;
    }

    // Teste 3: Admin PODE criar produtos
    try {
      await testEnv.clearFirestore();
      const adminDb = testEnv.authenticatedContext('admin1', { email: 'admin@test.com' }).firestore();
      await adminDb.collection(`artifacts/${APP_ID}/public/data/users`).doc('admin1').set({
        email: 'admin@test.com',
        role: 'admin'
      });
      await assertSucceeds(
        adminDb.collection(`artifacts/${APP_ID}/public/data/products`).doc('prod1').set({
          name: 'Teste',
          price: 10,
          category: 'Bebida'
        })
      );
      console.log('✅ Teste 3: Admin PODE criar produtos - PASSOU');
      passed++;
    } catch (error) {
      console.log('❌ Teste 3: Admin PODE criar produtos - FALHOU');
      console.log('   Erro:', error.message);
      failed++;
    }

    // Teste 4: Garçom PODE criar comandas
    try {
      await testEnv.clearFirestore();
      const waiterDb = testEnv.authenticatedContext('waiter1', { email: 'waiter@test.com' }).firestore();
      await waiterDb.collection(`artifacts/${APP_ID}/public/data/users`).doc('waiter1').set({
        email: 'waiter@test.com',
        role: 'waiter'
      });
      await assertSucceeds(
        waiterDb.collection(`artifacts/${APP_ID}/public/data/comandas`).doc('comanda1').set({
          tableNumber: '1',
          status: 'open',
          items: [],
          total: 0
        })
      );
      console.log('✅ Teste 4: Garçom PODE criar comandas - PASSOU');
      passed++;
    } catch (error) {
      console.log('❌ Teste 4: Garçom PODE criar comandas - FALHOU');
      console.log('   Erro:', error.message);
      failed++;
    }

    // Teste 5: Cliente NÃO pode criar comandas
    try {
      await testEnv.clearFirestore();
      const clientDb = testEnv.authenticatedContext('client1', { email: 'client@test.com' }).firestore();
      await clientDb.collection(`artifacts/${APP_ID}/public/data/users`).doc('client1').set({
        email: 'client@test.com',
        role: 'client'
      });
      await assertFails(
        clientDb.collection(`artifacts/${APP_ID}/public/data/comandas`).doc('comanda1').set({
          tableNumber: '1',
          status: 'open',
          items: [],
          total: 0
        })
      );
      console.log('✅ Teste 5: Cliente NÃO pode criar comandas - PASSOU');
      passed++;
    } catch (error) {
      console.log('❌ Teste 5: Cliente NÃO pode criar comandas - FALHOU');
      console.log('   Erro:', error.message);
      failed++;
    }

    // Teste 6: Admin PODE atualizar roles
    try {
      await testEnv.clearFirestore();
      const adminDb = testEnv.authenticatedContext('admin1', { email: 'admin@test.com' }).firestore();
      const userDb = testEnv.authenticatedContext('user1', { email: 'user@test.com' }).firestore();
      
      await adminDb.collection(`artifacts/${APP_ID}/public/data/users`).doc('admin1').set({
        email: 'admin@test.com',
        role: 'admin'
      });
      await userDb.collection(`artifacts/${APP_ID}/public/data/users`).doc('user1').set({
        email: 'user@test.com',
        role: 'client'
      });
      
      await assertSucceeds(
        adminDb.collection(`artifacts/${APP_ID}/public/data/users`).doc('user1').update({
          role: 'waiter'
        })
      );
      console.log('✅ Teste 6: Admin PODE atualizar roles - PASSOU');
      passed++;
    } catch (error) {
      console.log('❌ Teste 6: Admin PODE atualizar roles - FALHOU');
      console.log('   Erro:', error.message);
      failed++;
    }

    // Teste 7: Cliente NÃO pode atualizar roles de outros
    try {
      await testEnv.clearFirestore();
      const user1Db = testEnv.authenticatedContext('user1', { email: 'user1@test.com' }).firestore();
      const user2Db = testEnv.authenticatedContext('user2', { email: 'user2@test.com' }).firestore();
      
      await user1Db.collection(`artifacts/${APP_ID}/public/data/users`).doc('user1').set({
        email: 'user1@test.com',
        role: 'client'
      });
      await user2Db.collection(`artifacts/${APP_ID}/public/data/users`).doc('user2').set({
        email: 'user2@test.com',
        role: 'client'
      });
      
      await assertFails(
        user1Db.collection(`artifacts/${APP_ID}/public/data/users`).doc('user2').update({
          role: 'admin'
        })
      );
      console.log('✅ Teste 7: Cliente NÃO pode atualizar roles de outros - PASSOU');
      passed++;
    } catch (error) {
      console.log('❌ Teste 7: Cliente NÃO pode atualizar roles de outros - FALHOU');
      console.log('   Erro:', error.message);
      failed++;
    }

    // Teste 8: Garçom PODE atualizar alertas
    try {
      await testEnv.clearFirestore();
      const waiterDb = testEnv.authenticatedContext('waiter1', { email: 'waiter@test.com' }).firestore();
      await waiterDb.collection(`artifacts/${APP_ID}/public/data/users`).doc('waiter1').set({
        email: 'waiter@test.com',
        role: 'waiter'
      });
      
      const unauthedDb = testEnv.unauthenticatedContext().firestore();
      const alertRef = await unauthedDb.collection(`artifacts/${APP_ID}/public/data/tableAlerts`).add({
        tableNumber: '1',
        reason: 'client_call',
        status: 'pending'
      });
      
      await assertSucceeds(
        waiterDb.collection(`artifacts/${APP_ID}/public/data/tableAlerts`).doc(alertRef.id).update({
          status: 'resolved'
        })
      );
      console.log('✅ Teste 8: Garçom PODE atualizar alertas - PASSOU');
      passed++;
    } catch (error) {
      console.log('❌ Teste 8: Garçom PODE atualizar alertas - FALHOU');
      console.log('   Erro:', error.message);
      failed++;
    }

    // Teste 9: Admin PODE escrever configurações
    try {
      await testEnv.clearFirestore();
      const adminDb = testEnv.authenticatedContext('admin1', { email: 'admin@test.com' }).firestore();
      await adminDb.collection(`artifacts/${APP_ID}/public/data/users`).doc('admin1').set({
        email: 'admin@test.com',
        role: 'admin'
      });
      
      await assertSucceeds(
        adminDb.collection(`artifacts/${APP_ID}/public/data/config`).doc('discountCode').set({
          code: 'TEST123'
        })
      );
      console.log('✅ Teste 9: Admin PODE escrever configurações - PASSOU');
      passed++;
    } catch (error) {
      console.log('❌ Teste 9: Admin PODE escrever configurações - FALHOU');
      console.log('   Erro:', error.message);
      failed++;
    }

    // Resumo
    console.log('\n' + '='.repeat(50));
    console.log(`📊 Resumo: ${passed} passaram, ${failed} falharam`);
    console.log('='.repeat(50) + '\n');

    if (failed === 0) {
      console.log('🎉 Todos os testes passaram!');
      process.exit(0);
    } else {
      console.log('⚠️  Alguns testes falharam. Revise as regras.');
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ Erro ao executar testes:', error);
    process.exit(1);
  } finally {
    if (testEnv) {
      await testEnv.cleanup();
    }
  }
}

runTests();

