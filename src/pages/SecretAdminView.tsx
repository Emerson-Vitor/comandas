import { useState, useMemo, useEffect } from 'react';
import { ShoppingBag, Receipt, UtensilsCrossed, Trash2, Users, DollarSign, BellRing, Eye } from 'lucide-react';
import { collection, addDoc, doc, deleteDoc, getDocs, onSnapshot, updateDoc } from 'firebase/firestore';
import { db, appId } from '../config/firebase';
import { useTheme } from '../contexts/ThemeContext';
import { Product, Comanda, Category, TableAlert, UserRole, Role } from '../types';
import { formatCurrency } from '../utils/formatCurrency';

interface SecretAdminViewProps {
  products: Product[];
  comandas: Comanda[];
  categories: Category[];
  tableAlerts: TableAlert[];
}

export default function SecretAdminView({ products, comandas, categories, tableAlerts }: SecretAdminViewProps) {
  const { theme } = useTheme();
  const [loading, setLoading] = useState<string | null>(null);
  const [allUsers, setAllUsers] = useState<UserRole[]>([]);
  const [activeView, setActiveView] = useState<'dashboard' | 'products' | 'comandas' | 'users' | 'alerts' | 'tools'>('dashboard');

  // Carregar usuários
  useEffect(() => {
    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
    const unsubscribe = onSnapshot(usersRef, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserRole));
      setAllUsers(items);
    });
    return () => unsubscribe();
  }, []);

  // Estatísticas
  const stats = useMemo(() => {
    const openComandas = comandas.filter(c => c.status === 'open');
    const closedComandas = comandas.filter(c => c.status === 'closed');
    const totalSales = closedComandas
      .filter(c => c.paymentMethod && c.paymentMethod !== 'no_payment')
      .reduce((acc, c) => acc + c.total, 0);
    
    const activeItems = openComandas.flatMap(c => c.items.filter(i => i.status !== 'delivered' && i.status !== 'cancelled'));
    const pendingItems = activeItems.filter(i => i.status === 'pending').length;
    const preparingItems = activeItems.filter(i => i.status === 'preparing').length;
    const readyItems = activeItems.filter(i => i.status === 'ready').length;

    return {
      totalProducts: products.length,
      totalCategories: categories.length,
      openComandas: openComandas.length,
      closedComandas: closedComandas.length,
      totalSales,
      pendingItems,
      preparingItems,
      readyItems,
      totalUsers: allUsers.length,
      pendingAlerts: tableAlerts.filter(a => a.status === 'pending').length
    };
  }, [products, categories, comandas, allUsers, tableAlerts]);

  // Funções de geração (mantidas do código original)
  const generateCardapio = async () => {
    setLoading('cardapio');
    try {
      const productsRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
      const produtos = [
        { name: 'Coca-Cola 350ml', price: 5.50, category: 'Bebidas' },
        { name: 'Água Mineral 500ml', price: 3.00, category: 'Bebidas' },
        { name: 'Suco de Laranja', price: 6.00, category: 'Bebidas' },
        { name: 'Cerveja Heineken', price: 8.50, category: 'Bebidas' },
        { name: 'Refrigerante Guaraná', price: 5.00, category: 'Bebidas' },
        { name: 'Água com Gás', price: 3.50, category: 'Bebidas' },
        { name: 'Batata Frita', price: 12.00, category: 'Entradas' },
        { name: 'Anéis de Cebola', price: 14.00, category: 'Entradas' },
        { name: 'Coxinha de Frango', price: 4.50, category: 'Entradas' },
        { name: 'Bruschetta', price: 16.00, category: 'Entradas' },
        { name: 'Salada Caesar', price: 18.00, category: 'Entradas' },
        { name: 'Hambúrguer Clássico', price: 22.00, category: 'Pratos Principais' },
        { name: 'Hambúrguer Bacon', price: 26.00, category: 'Pratos Principais' },
        { name: 'Pizza Margherita', price: 28.00, category: 'Pratos Principais' },
        { name: 'Pizza Calabresa', price: 30.00, category: 'Pratos Principais' },
        { name: 'Pizza 4 Queijos', price: 32.00, category: 'Pratos Principais' },
        { name: 'Frango Grelhado', price: 24.00, category: 'Pratos Principais' },
        { name: 'Picanha na Chapa', price: 38.00, category: 'Pratos Principais' },
        { name: 'Risotto de Camarão', price: 35.00, category: 'Pratos Principais' },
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

  const deleteCardapio = async () => {
    if (!confirm('⚠️ Tem certeza que deseja APAGAR TODOS os produtos do cardápio? Esta ação não pode ser desfeita!')) return;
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
    if (!confirm('⚠️ Tem certeza que deseja APAGAR TODAS as comandas fechadas (histórico)? Esta ação não pode ser desfeita!')) return;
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
    if (!confirm('⚠️ Tem certeza que deseja APAGAR TODAS as comandas abertas? Esta ação não pode ser desfeita!')) return;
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

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-gray-50 text-slate-800'} transition-colors duration-300`}>
      {/* Header */}
      <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border-b sticky top-0 z-50 shadow-lg`}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-black mb-2">🔐 Painel Administrativo Completo</h1>
          <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
            Visão completa do sistema
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border-b sticky top-[88px] z-40`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-2 overflow-x-auto">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Eye },
              { id: 'products', label: 'Produtos', icon: ShoppingBag },
              { id: 'comandas', label: 'Comandas', icon: Receipt },
              { id: 'users', label: 'Usuários', icon: Users },
              { id: 'alerts', label: 'Alertas', icon: BellRing },
              { id: 'tools', label: 'Ferramentas', icon: UtensilsCrossed }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveView(id as any)}
                className={`flex items-center gap-2 px-4 py-3 font-bold text-sm whitespace-nowrap border-b-2 transition ${
                  activeView === id
                    ? 'border-blue-500 text-blue-600'
                    : `${theme === 'dark' ? 'border-transparent text-slate-400 hover:text-white' : 'border-transparent text-slate-600 hover:text-slate-900'}`
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {activeView === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} p-6 rounded-xl shadow-lg border ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <ShoppingBag className="text-blue-500" size={24} />
                <span className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{stats.totalProducts}</span>
              </div>
              <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Produtos</p>
            </div>
            <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} p-6 rounded-xl shadow-lg border ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <Receipt className="text-green-500" size={24} />
                <span className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{stats.openComandas}</span>
              </div>
              <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Comandas Abertas</p>
            </div>
            <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} p-6 rounded-xl shadow-lg border ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="text-emerald-500" size={24} />
                <span className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{formatCurrency(stats.totalSales)}</span>
              </div>
              <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Vendas Totais</p>
            </div>
            <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} p-6 rounded-xl shadow-lg border ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
              <div className="flex items-center justify-between mb-2">
                <Users className="text-purple-500" size={24} />
                <span className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{stats.totalUsers}</span>
              </div>
              <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Usuários</p>
            </div>
          </div>
        )}

        {activeView === 'products' && (
          <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-xl shadow-lg border ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'} p-6`}>
            <h2 className="text-xl font-bold mb-4">Produtos ({products.length})</h2>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {products.map(p => (
                <div key={p.id} className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'} flex justify-between items-center`}>
                  <div>
                    <p className="font-bold">{p.name}</p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>{p.category}</p>
                  </div>
                  <span className="font-bold">{formatCurrency(p.price)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeView === 'comandas' && (
          <div className="space-y-4">
            <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-xl shadow-lg border ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'} p-6`}>
              <h2 className="text-xl font-bold mb-4">Comandas Abertas ({stats.openComandas})</h2>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {comandas.filter(c => c.status === 'open').map(c => (
                  <div key={c.id} className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold">Comanda {c.tableNumber}</span>
                      <span className="font-bold">{formatCurrency(c.total)}</span>
                    </div>
                    <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>{c.items.length} itens</p>
                  </div>
                ))}
              </div>
            </div>
            <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-xl shadow-lg border ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'} p-6`}>
              <h2 className="text-xl font-bold mb-4">Comandas Fechadas ({stats.closedComandas})</h2>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {comandas.filter(c => c.status === 'closed').slice(0, 20).map(c => (
                  <div key={c.id} className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold">Comanda {c.tableNumber}</span>
                      <span className="font-bold">{formatCurrency(c.total)}</span>
                    </div>
                    <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                      {c.paymentMethod || 'N/A'} • {c.items.length} itens
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeView === 'users' && (
          <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-xl shadow-lg border ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'} p-6`}>
            <h2 className="text-xl font-bold mb-4">Usuários ({allUsers.length})</h2>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {allUsers.map(u => (
                <div key={u.id} className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-slate-700 border-slate-600' : 'bg-slate-50 border-slate-200'} flex justify-between items-center`}>
                  <div>
                    <p className="font-bold">{u.email}</p>
                  </div>
                  <select
                    value={u.role}
                    onChange={async (e) => {
                      const newRole = e.target.value as Role;
                      try {
                        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', u.id), { role: newRole });
                      } catch (err) {
                        alert('Erro ao atualizar role');
                      }
                    }}
                    className={`px-3 py-2 rounded-lg font-bold text-sm ${theme === 'dark' ? 'bg-slate-600 text-white border-slate-500' : 'bg-white border-slate-300'} border`}
                  >
                    <option value="admin">Admin</option>
                    <option value="kitchen">Cozinha</option>
                    <option value="waiter">Garçom</option>
                    <option value="client">Cliente</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeView === 'alerts' && (
          <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} rounded-xl shadow-lg border ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'} p-6`}>
            <h2 className="text-xl font-bold mb-4">Alertas ({tableAlerts.length})</h2>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {tableAlerts.map(a => (
                <div key={a.id} className={`p-4 rounded-lg border ${a.status === 'pending' ? 'border-orange-500' : 'border-slate-300'} ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-50'}`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-bold">Comanda {a.tableNumber}</p>
                      <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>
                        {a.reason} • {a.status}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeView === 'tools' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold mb-4">Gerar Dados</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button onClick={generateCardapio} disabled={loading !== null} className={`p-6 rounded-xl border-2 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-blue-50 border-blue-200'} ${loading !== null ? 'opacity-50' : ''}`}>
                  <ShoppingBag size={32} className="mb-2" />
                  <p className="font-bold">Gerar Cardápio</p>
                </button>
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold mb-4 text-red-600">Apagar Dados</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button onClick={deleteCardapio} disabled={loading !== null} className={`p-6 rounded-xl border-2 ${theme === 'dark' ? 'bg-red-900/30 border-red-700' : 'bg-red-50 border-red-200'} ${loading !== null ? 'opacity-50' : ''}`}>
                  <Trash2 size={32} className="mb-2" />
                  <p className="font-bold">Apagar Cardápio</p>
                </button>
                <button onClick={deleteHistorico} disabled={loading !== null} className={`p-6 rounded-xl border-2 ${theme === 'dark' ? 'bg-red-900/30 border-red-700' : 'bg-red-50 border-red-200'} ${loading !== null ? 'opacity-50' : ''}`}>
                  <Trash2 size={32} className="mb-2" />
                  <p className="font-bold">Apagar Histórico</p>
                </button>
                <button onClick={deleteComandas} disabled={loading !== null} className={`p-6 rounded-xl border-2 ${theme === 'dark' ? 'bg-red-900/30 border-red-700' : 'bg-red-50 border-red-200'} ${loading !== null ? 'opacity-50' : ''}`}>
                  <Trash2 size={32} className="mb-2" />
                  <p className="font-bold">Apagar Comandas</p>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
