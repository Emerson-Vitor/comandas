import { useState } from 'react';
import { ShoppingBag, Receipt, UtensilsCrossed, Loader2, Trash2 } from 'lucide-react';
import { collection, addDoc, serverTimestamp, doc, deleteDoc, getDocs } from 'firebase/firestore';
import { db, appId } from '../config/firebase';
import { useTheme } from '../contexts/ThemeContext';

export default function SecretAdminView() {
  const { theme } = useTheme();
  const [loading, setLoading] = useState<string | null>(null);

  const generateCardapio = async () => {
    setLoading('cardapio');
    try {
      const productsRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
      
      const produtos = [
        // Bebidas
        { name: 'Coca-Cola 350ml', price: 5.50, category: 'Bebidas' },
        { name: 'Água Mineral 500ml', price: 3.00, category: 'Bebidas' },
        { name: 'Suco de Laranja', price: 6.00, category: 'Bebidas' },
        { name: 'Cerveja Heineken', price: 8.50, category: 'Bebidas' },
        { name: 'Refrigerante Guaraná', price: 5.00, category: 'Bebidas' },
        { name: 'Água com Gás', price: 3.50, category: 'Bebidas' },
        
        // Entradas
        { name: 'Batata Frita', price: 12.00, category: 'Entradas' },
        { name: 'Anéis de Cebola', price: 14.00, category: 'Entradas' },
        { name: 'Coxinha de Frango', price: 4.50, category: 'Entradas' },
        { name: 'Bruschetta', price: 16.00, category: 'Entradas' },
        { name: 'Salada Caesar', price: 18.00, category: 'Entradas' },
        
        // Pratos Principais
        { name: 'Hambúrguer Clássico', price: 22.00, category: 'Pratos Principais' },
        { name: 'Hambúrguer Bacon', price: 26.00, category: 'Pratos Principais' },
        { name: 'Pizza Margherita', price: 28.00, category: 'Pratos Principais' },
        { name: 'Pizza Calabresa', price: 30.00, category: 'Pratos Principais' },
        { name: 'Pizza 4 Queijos', price: 32.00, category: 'Pratos Principais' },
        { name: 'Frango Grelhado', price: 24.00, category: 'Pratos Principais' },
        { name: 'Picanha na Chapa', price: 38.00, category: 'Pratos Principais' },
        { name: 'Risotto de Camarão', price: 35.00, category: 'Pratos Principais' },
        
        // Sobremesas
        { name: 'Pudim', price: 8.00, category: 'Sobremesas' },
        { name: 'Brownie com Sorvete', price: 12.00, category: 'Sobremesas' },
        { name: 'Mousse de Chocolate', price: 10.00, category: 'Sobremesas' },
        { name: 'Torta de Limão', price: 11.00, category: 'Sobremesas' },
      ];

      for (const produto of produtos) {
        await addDoc(productsRef, produto);
      }

      alert(`✅ Cardápio gerado com sucesso! ${produtos.length} produtos adicionados.`);
    } catch (error) {
      console.error('Erro ao gerar cardápio:', error);
      alert('❌ Erro ao gerar cardápio. Verifique o console.');
    } finally {
      setLoading(null);
    }
  };

  const generateHistorico = async () => {
    setLoading('historico');
    try {
      const comandasRef = collection(db, 'artifacts', appId, 'public', 'data', 'comandas');
      
      const historico = [
        {
          tableNumber: '1',
          status: 'closed' as const,
          items: [
            {
              id: 'item1',
              productId: 'prod1',
              name: 'Hambúrguer Clássico',
              price: 22.00,
              quantity: 2,
              status: 'delivered' as const,
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
            },
            {
              id: 'item2',
              productId: 'prod2',
              name: 'Coca-Cola 350ml',
              price: 5.50,
              quantity: 2,
              status: 'delivered' as const,
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
            }
          ],
          total: 55.00,
          paymentMethod: 'pix' as const,
          createdAt: serverTimestamp(),
          closedAt: serverTimestamp()
        },
        {
          tableNumber: '3',
          status: 'closed' as const,
          items: [
            {
              id: 'item3',
              productId: 'prod3',
              name: 'Pizza Margherita',
              price: 28.00,
              quantity: 1,
              status: 'delivered' as const,
              timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
            },
            {
              id: 'item4',
              productId: 'prod4',
              name: 'Batata Frita',
              price: 12.00,
              quantity: 1,
              status: 'delivered' as const,
              timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
            },
            {
              id: 'item5',
              productId: 'prod5',
              name: 'Cerveja Heineken',
              price: 8.50,
              quantity: 3,
              status: 'delivered' as const,
              timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
            }
          ],
          total: 64.50,
          paymentMethod: 'card' as const,
          createdAt: serverTimestamp(),
          closedAt: serverTimestamp()
        },
        {
          tableNumber: '5',
          status: 'closed' as const,
          items: [
            {
              id: 'item6',
              productId: 'prod6',
              name: 'Picanha na Chapa',
              price: 38.00,
              quantity: 2,
              status: 'delivered' as const,
              timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
            },
            {
              id: 'item7',
              productId: 'prod7',
              name: 'Água Mineral 500ml',
              price: 3.00,
              quantity: 2,
              status: 'delivered' as const,
              timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
            },
            {
              id: 'item8',
              productId: 'prod8',
              name: 'Brownie com Sorvete',
              price: 12.00,
              quantity: 1,
              status: 'delivered' as const,
              timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
            }
          ],
          total: 91.00,
          paymentMethod: 'cash' as const,
          createdAt: serverTimestamp(),
          closedAt: serverTimestamp()
        },
        {
          tableNumber: '7',
          status: 'closed' as const,
          items: [
            {
              id: 'item9',
              productId: 'prod9',
              name: 'Risotto de Camarão',
              price: 35.00,
              quantity: 1,
              status: 'delivered' as const,
              timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString()
            },
            {
              id: 'item10',
              productId: 'prod10',
              name: 'Suco de Laranja',
              price: 6.00,
              quantity: 2,
              status: 'delivered' as const,
              timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString()
            }
          ],
          total: 47.00,
          paymentMethod: 'pix' as const,
          discount: 5.00,
          discountCode: 'DESC10',
          createdAt: serverTimestamp(),
          closedAt: serverTimestamp()
        },
        {
          tableNumber: '9',
          status: 'closed' as const,
          items: [
            {
              id: 'item11',
              productId: 'prod11',
              name: 'Frango Grelhado',
              price: 24.00,
              quantity: 1,
              status: 'delivered' as const,
              timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString()
            }
          ],
          total: 24.00,
          paymentMethod: 'no_payment' as const,
          noPaymentReason: 'Cliente não compareceu',
          noPaymentCode: 'ADMIN123',
          createdAt: serverTimestamp(),
          closedAt: serverTimestamp()
        }
      ];

      for (const comanda of historico) {
        await addDoc(comandasRef, comanda);
      }

      alert(`✅ Histórico gerado com sucesso! ${historico.length} comandas fechadas adicionadas.`);
    } catch (error) {
      console.error('Erro ao gerar histórico:', error);
      alert('❌ Erro ao gerar histórico. Verifique o console.');
    } finally {
      setLoading(null);
    }
  };

  const deleteCardapio = async () => {
    if (!confirm('⚠️ Tem certeza que deseja APAGAR TODOS os produtos do cardápio? Esta ação não pode ser desfeita!')) {
      return;
    }
    
    setLoading('delete-cardapio');
    try {
      const productsRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
      const snapshot = await getDocs(productsRef);
      let count = 0;
      
      for (const docSnap of snapshot.docs) {
        await deleteDoc(doc(productsRef, docSnap.id));
        count++;
      }
      
      alert(`✅ Cardápio apagado com sucesso! ${count} produtos removidos.`);
    } catch (error) {
      console.error('Erro ao apagar cardápio:', error);
      alert('❌ Erro ao apagar cardápio. Verifique o console.');
    } finally {
      setLoading(null);
    }
  };

  const deleteHistorico = async () => {
    if (!confirm('⚠️ Tem certeza que deseja APAGAR TODAS as comandas fechadas (histórico)? Esta ação não pode ser desfeita!')) {
      return;
    }
    
    setLoading('delete-historico');
    try {
      const comandasRef = collection(db, 'artifacts', appId, 'public', 'data', 'comandas');
      const snapshot = await getDocs(comandasRef);
      let count = 0;
      
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data();
        if (data.status === 'closed') {
          await deleteDoc(doc(comandasRef, docSnap.id));
          count++;
        }
      }
      
      alert(`✅ Histórico apagado com sucesso! ${count} comandas fechadas removidas.`);
    } catch (error) {
      console.error('Erro ao apagar histórico:', error);
      alert('❌ Erro ao apagar histórico. Verifique o console.');
    } finally {
      setLoading(null);
    }
  };

  const deleteComandas = async () => {
    if (!confirm('⚠️ Tem certeza que deseja APAGAR TODAS as comandas abertas? Esta ação não pode ser desfeita!')) {
      return;
    }
    
    setLoading('delete-comandas');
    try {
      const comandasRef = collection(db, 'artifacts', appId, 'public', 'data', 'comandas');
      const snapshot = await getDocs(comandasRef);
      let count = 0;
      
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data();
        if (data.status === 'open') {
          await deleteDoc(doc(comandasRef, docSnap.id));
          count++;
        }
      }
      
      alert(`✅ Comandas abertas apagadas com sucesso! ${count} comandas removidas.`);
    } catch (error) {
      console.error('Erro ao apagar comandas:', error);
      alert('❌ Erro ao apagar comandas. Verifique o console.');
    } finally {
      setLoading(null);
    }
  };

  const generateComandas = async () => {
    setLoading('comandas');
    try {
      const comandasRef = collection(db, 'artifacts', appId, 'public', 'data', 'comandas');
      
      const comandas = [
        {
          tableNumber: '2',
          status: 'open' as const,
          items: [
            {
              id: 'item12',
              productId: 'prod12',
              name: 'Hambúrguer Bacon',
              price: 26.00,
              quantity: 1,
              status: 'pending' as const,
              timestamp: new Date().toISOString()
            },
            {
              id: 'item13',
              productId: 'prod13',
              name: 'Batata Frita',
              price: 12.00,
              quantity: 1,
              status: 'preparing' as const,
              timestamp: new Date().toISOString()
            }
          ],
          total: 38.00,
          createdAt: serverTimestamp()
        },
        {
          tableNumber: '4',
          status: 'open' as const,
          items: [
            {
              id: 'item14',
              productId: 'prod14',
              name: 'Pizza 4 Queijos',
              price: 32.00,
              quantity: 1,
              status: 'ready' as const,
              timestamp: new Date().toISOString()
            },
            {
              id: 'item15',
              productId: 'prod15',
              name: 'Cerveja Heineken',
              price: 8.50,
              quantity: 2,
              status: 'delivered' as const,
              timestamp: new Date().toISOString()
            }
          ],
          total: 49.00,
          createdAt: serverTimestamp()
        },
        {
          tableNumber: '6',
          status: 'open' as const,
          items: [
            {
              id: 'item16',
              productId: 'prod16',
              name: 'Salada Caesar',
              price: 18.00,
              quantity: 2,
              status: 'pending' as const,
              timestamp: new Date().toISOString()
            },
            {
              id: 'item17',
              productId: 'prod17',
              name: 'Água com Gás',
              price: 3.50,
              quantity: 2,
              status: 'pending' as const,
              timestamp: new Date().toISOString()
            }
          ],
          total: 43.00,
          createdAt: serverTimestamp()
        },
        {
          tableNumber: '8',
          status: 'open' as const,
          items: [
            {
              id: 'item18',
              productId: 'prod18',
              name: 'Picanha na Chapa',
              price: 38.00,
              quantity: 1,
              status: 'preparing' as const,
              timestamp: new Date().toISOString()
            },
            {
              id: 'item19',
              productId: 'prod19',
              name: 'Refrigerante Guaraná',
              price: 5.00,
              quantity: 1,
              status: 'ready' as const,
              timestamp: new Date().toISOString()
            }
          ],
          total: 43.00,
          createdAt: serverTimestamp()
        },
        {
          tableNumber: '10',
          status: 'open' as const,
          items: [],
          total: 0,
          createdAt: serverTimestamp()
        }
      ];

      for (const comanda of comandas) {
        await addDoc(comandasRef, comanda);
      }

      alert(`✅ Comandas geradas com sucesso! ${comandas.length} comandas abertas adicionadas.`);
    } catch (error) {
      console.error('Erro ao gerar comandas:', error);
      alert('❌ Erro ao gerar comandas. Verifique o console.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-gray-50 text-slate-800'} flex items-center justify-center p-6 transition-colors duration-300`}>
      <div className={`max-w-2xl w-full ${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-2xl shadow-2xl p-8 space-y-6`}>
        <div className="text-center mb-8">
          <h1 className={`text-3xl font-black mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
            🔐 Página Secreta Admin
          </h1>
          <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
            Gerador de dados de teste
          </p>
        </div>

        <div className="space-y-6">
          {/* Seção Gerar */}
          <div>
            <h2 className={`text-lg font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              ➕ Gerar Dados
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Botão Gerar Cardápio */}
              <button
                onClick={generateCardapio}
                disabled={loading !== null}
                className={`group relative flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 hover:border-blue-500 hover:bg-slate-600 text-white'
                    : 'bg-blue-50 border-blue-200 hover:border-blue-500 hover:bg-blue-100 text-slate-900'
                } ${loading !== null ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 hover:shadow-lg'}`}
              >
                {loading === 'cardapio' ? (
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                ) : (
                  <ShoppingBag className="w-8 h-8 mb-2" />
                )}
                <span className="font-bold text-sm">Gerar Cardápio</span>
                <span className={`text-xs mt-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                  Produtos de teste
                </span>
              </button>

              {/* Botão Gerar Histórico */}
              <button
                onClick={generateHistorico}
                disabled={loading !== null}
                className={`group relative flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 hover:border-green-500 hover:bg-slate-600 text-white'
                    : 'bg-green-50 border-green-200 hover:border-green-500 hover:bg-green-100 text-slate-900'
                } ${loading !== null ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 hover:shadow-lg'}`}
              >
                {loading === 'historico' ? (
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                ) : (
                  <Receipt className="w-8 h-8 mb-2" />
                )}
                <span className="font-bold text-sm">Gerar Histórico</span>
                <span className={`text-xs mt-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                  Comandas fechadas
                </span>
              </button>

              {/* Botão Gerar Comandas */}
              <button
                onClick={generateComandas}
                disabled={loading !== null}
                className={`group relative flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-slate-700 border-slate-600 hover:border-orange-500 hover:bg-slate-600 text-white'
                    : 'bg-orange-50 border-orange-200 hover:border-orange-500 hover:bg-orange-100 text-slate-900'
                } ${loading !== null ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 hover:shadow-lg'}`}
              >
                {loading === 'comandas' ? (
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                ) : (
                  <UtensilsCrossed className="w-8 h-8 mb-2" />
                )}
                <span className="font-bold text-sm">Gerar Comandas</span>
                <span className={`text-xs mt-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                  Comandas abertas
                </span>
              </button>
            </div>
          </div>

          {/* Seção Apagar */}
          <div>
            <h2 className={`text-lg font-bold mb-4 ${theme === 'dark' ? 'text-red-300' : 'text-red-600'}`}>
              🗑️ Apagar Dados
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Botão Apagar Cardápio */}
              <button
                onClick={deleteCardapio}
                disabled={loading !== null}
                className={`group relative flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-red-900/30 border-red-700 hover:border-red-500 hover:bg-red-900/50 text-white'
                    : 'bg-red-50 border-red-200 hover:border-red-500 hover:bg-red-100 text-red-900'
                } ${loading !== null ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 hover:shadow-lg'}`}
              >
                {loading === 'delete-cardapio' ? (
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                ) : (
                  <Trash2 className="w-8 h-8 mb-2" />
                )}
                <span className="font-bold text-sm">Apagar Cardápio</span>
                <span className={`text-xs mt-1 ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                  Remove todos os produtos
                </span>
              </button>

              {/* Botão Apagar Histórico */}
              <button
                onClick={deleteHistorico}
                disabled={loading !== null}
                className={`group relative flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-red-900/30 border-red-700 hover:border-red-500 hover:bg-red-900/50 text-white'
                    : 'bg-red-50 border-red-200 hover:border-red-500 hover:bg-red-100 text-red-900'
                } ${loading !== null ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 hover:shadow-lg'}`}
              >
                {loading === 'delete-historico' ? (
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                ) : (
                  <Trash2 className="w-8 h-8 mb-2" />
                )}
                <span className="font-bold text-sm">Apagar Histórico</span>
                <span className={`text-xs mt-1 ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                  Remove comandas fechadas
                </span>
              </button>

              {/* Botão Apagar Comandas */}
              <button
                onClick={deleteComandas}
                disabled={loading !== null}
                className={`group relative flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-red-900/30 border-red-700 hover:border-red-500 hover:bg-red-900/50 text-white'
                    : 'bg-red-50 border-red-200 hover:border-red-500 hover:bg-red-100 text-red-900'
                } ${loading !== null ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 hover:shadow-lg'}`}
              >
                {loading === 'delete-comandas' ? (
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                ) : (
                  <Trash2 className="w-8 h-8 mb-2" />
                )}
                <span className="font-bold text-sm">Apagar Comandas</span>
                <span className={`text-xs mt-1 ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                  Remove comandas abertas
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className={`mt-8 p-4 rounded-lg ${theme === 'dark' ? 'bg-red-900/20 border border-red-700/50' : 'bg-red-50 border border-red-200'}`}>
          <p className={`text-xs ${theme === 'dark' ? 'text-red-300' : 'text-red-600'} text-center font-semibold`}>
            ⚠️ ATENÇÃO: Esta página pode gerar e apagar dados do banco de dados. Use com extremo cuidado!
          </p>
        </div>
      </div>
    </div>
  );
}

