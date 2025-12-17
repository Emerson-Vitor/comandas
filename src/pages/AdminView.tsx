
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, DollarSign, Clock, ShoppingBag, Users, Shield, Wand2, ChefHat, UtensilsCrossed, Sparkles, History, Receipt, Percent, Ban } from 'lucide-react';
import { Product, Comanda, Role, UserRole, Category } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { collection, onSnapshot, doc, getDoc, setDoc } from 'firebase/firestore';
import { db, appId } from '../config/firebase';
import { useTheme } from '../contexts/ThemeContext';

interface AdminViewProps {
  products: Product[];
  comandas: Comanda[];
  categories: Category[];
  onAddProduct: (name: string, price: number, category: string) => void;
  onDeleteProduct: (id: string) => void;
  onAddCategory: (name: string) => void;
  onDeleteCategory: (id: string) => void;
  onUpdateUserRole: (userId: string, newRole: Role) => void;
  currentUserId: string;
  onImpersonateRole: (role: Role | null) => void;
  impersonatedRole: Role | null;
}

export default function AdminView({ 
  products, 
  comandas, 
  categories,
  onAddProduct, 
  onDeleteProduct,
  onAddCategory,
  onDeleteCategory,
  onUpdateUserRole,
  currentUserId,
  onImpersonateRole,
  impersonatedRole
}: AdminViewProps) {
  const { theme } = useTheme();
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCat, setNewProdCat] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [allUsers, setAllUsers] = useState<UserRole[]>([]);
  const [activeTab, setActiveTab] = useState<'products' | 'users' | 'settings' | 'history' | 'categories'>('products');
  const [discountCode, setDiscountCode] = useState('');
  const [currentDiscountCode, setCurrentDiscountCode] = useState<string>('');
  const [historyPeriodHours, setHistoryPeriodHours] = useState<number>(72); // Padrão 72h
  const [newHistoryPeriodHours, setNewHistoryPeriodHours] = useState<string>('72');

  // Função para verificar se está dentro do período configurável
  const isWithinPeriod = (timestamp: any): boolean => {
    if (!timestamp?.seconds) return false;
    const closedDate = new Date(timestamp.seconds * 1000);
    const now = new Date();
    const diffInHours = (now.getTime() - closedDate.getTime()) / (1000 * 60 * 60);
    return diffInHours <= historyPeriodHours;
  };

  const totalSalesToday = comandas
    .filter((c) => {
      if (c.status !== 'closed' || !c.paymentMethod || c.paymentMethod === 'no_payment') return false;
      return isWithinPeriod(c.closedAt);
    })
    .reduce((acc, c) => acc + c.total, 0);
  
  const closedComandas = comandas
    .filter((c) => c.status === 'closed' && isWithinPeriod(c.closedAt))
    .sort((a, b) => {
      const aTime = a.closedAt?.seconds || 0;
      const bTime = b.closedAt?.seconds || 0;
      return bTime - aTime; // Mais recentes primeiro
    });

  // Listen to Users
  useEffect(() => {
    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
    const unsubscribe = onSnapshot(usersRef, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserRole));
      setAllUsers(items);
    }, (err) => console.error("Err users", err));

    return () => unsubscribe();
  }, []);

  // Load current discount code and history period
  useEffect(() => {
    const loadConfig = async () => {
      try {
        // Load discount code
        const discountRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'discount');
        const discountDoc = await getDoc(discountRef);
        if (discountDoc.exists()) {
          setCurrentDiscountCode(discountDoc.data().code || '');
        }

        // Load history period
        const historyPeriodRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'historyPeriod');
        const historyPeriodDoc = await getDoc(historyPeriodRef);
        if (historyPeriodDoc.exists()) {
          const hours = historyPeriodDoc.data().hours || 72;
          setHistoryPeriodHours(hours);
          setNewHistoryPeriodHours(hours.toString());
        }
      } catch (err) {
        console.error('Erro ao carregar configurações', err);
      }
    };
    loadConfig();
  }, []);

  const handleSaveDiscountCode = async () => {
    if (!discountCode.trim()) {
      alert('Digite um código!');
      return;
    }
    try {
      const configRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'discount');
      await setDoc(configRef, { code: discountCode.trim() }, { merge: true });
      setCurrentDiscountCode(discountCode.trim());
      setDiscountCode('');
      alert('Código de desconto salvo com sucesso!');
    } catch (err) {
      console.error('Erro ao salvar código', err);
      alert('Erro ao salvar código');
    }
  };

  const handleSaveHistoryPeriod = async () => {
    const hours = parseInt(newHistoryPeriodHours);
    if (isNaN(hours) || hours < 1) {
      alert('Digite um número válido de horas (mínimo 1)!');
      return;
    }
    try {
      const configRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'historyPeriod');
      await setDoc(configRef, { hours }, { merge: true });
      setHistoryPeriodHours(hours);
      alert(`Período de histórico atualizado para ${hours} horas!`);
    } catch (err) {
      console.error('Erro ao salvar período', err);
      alert('Erro ao salvar período');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProdName && newProdPrice && newProdCat) {
      onAddProduct(newProdName, parseFloat(newProdPrice), newProdCat);
      setNewProdName('');
      setNewProdPrice('');
      setNewProdCat(categories.length > 0 ? categories[0].name : '');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) {
      alert('Digite o nome da categoria!');
      return;
    }
    // Verificar se já existe categoria com esse nome
    if (categories.some(cat => cat.name.toLowerCase() === newCategoryName.trim().toLowerCase())) {
      alert('Já existe uma categoria com esse nome!');
      return;
    }
    try {
      await onAddCategory(newCategoryName.trim());
      setNewCategoryName('');
      // A categoria será adicionada automaticamente pelo listener do Firestore
    } catch (err: any) {
      console.error('Erro ao cadastrar categoria:', err);
      alert('Erro ao cadastrar categoria: ' + (err?.message || 'Erro desconhecido'));
    }
  };

  // Atualizar categoria padrão quando categorias mudarem
  useEffect(() => {
    if (categories.length > 0 && !newProdCat) {
      setNewProdCat(categories[0].name);
    }
  }, [categories, newProdCat]);

  const getRoleColor = (role: Role) => {
    switch(role) {
      case 'admin': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'waiter': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'kitchen': return 'bg-red-100 text-red-700 border-red-200';
      case 'client': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getRoleIcon = (role: Role) => {
    switch(role) {
      case 'admin': return <Sparkles size={14} className="mr-1" />;
      case 'waiter': return <UtensilsCrossed size={14} className="mr-1" />;
      case 'kitchen': return <ChefHat size={14} className="mr-1" />;
      case 'client': return <Wand2 size={14} className="mr-1" />;
      default: return null;
    }
  };

  return (
    <div className={`h-full ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'} flex flex-col transition-colors duration-300`}>
      {/* Immersive Header */}
      <header className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-gradient-to-br from-blue-600 to-blue-700'} text-white p-6 pt-8 pb-12 rounded-b-[2.5rem] relative shadow-2xl overflow-hidden shrink-0`}>
        {/* Subtle Pattern */}
        <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px'}}></div>
        
        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-blue-400 font-bold text-[10px] uppercase tracking-widest mb-1 flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div> Painel Administrativo
              </div>
              <h1 className="text-3xl md:text-4xl font-black">Painel de controle</h1>
            </div>
          </div>

          {/* Dashboard Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 shadow-xl">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-emerald-500/20 rounded-full">
                  <DollarSign size={20} className="text-emerald-400" />
                </div>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Vendas ({historyPeriodHours}h)</h3>
              </div>
              <p className="text-3xl font-black text-white mt-2">{formatCurrency(totalSalesToday)}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 shadow-xl">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-blue-500/20 rounded-full">
                  <Clock size={20} className="text-blue-400" />
                </div>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Abertas</h3>
              </div>
              <p className="text-3xl font-black text-white mt-2">
                {comandas.filter((c) => c.status === 'open').length}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 shadow-xl">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-purple-500/20 rounded-full">
                  <ShoppingBag size={20} className="text-purple-400" />
                </div>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Produtos</h3>
              </div>
              <p className="text-3xl font-black text-white mt-2">{products.length}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 -mt-8 relative z-20">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Tabs */}
          <div className={`flex gap-2 flex-wrap ${theme === 'dark' ? 'bg-white/10 backdrop-blur-md border-white/20' : 'bg-white border-slate-200'} rounded-2xl p-2 border shadow-xl`}>
            <button
              onClick={() => setActiveTab('products')}
              className={`flex-1 min-w-[80px] px-3 sm:px-4 md:px-6 py-2 sm:py-3 font-bold rounded-xl transition text-xs sm:text-sm md:text-base ${
                activeTab === 'products' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : theme === 'dark' ? 'text-slate-300 hover:text-white hover:bg-white/10' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ShoppingBag size={14} className="sm:w-4 sm:h-4 md:w-[18px] md:h-[18px] inline mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Produtos</span><span className="sm:hidden">Prod</span>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex-1 min-w-[80px] px-3 sm:px-4 md:px-6 py-2 sm:py-3 font-bold rounded-xl transition text-xs sm:text-sm md:text-base ${
                activeTab === 'users' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : theme === 'dark' ? 'text-slate-300 hover:text-white hover:bg-white/10' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Users size={14} className="sm:w-4 sm:h-4 md:w-[18px] md:h-[18px] inline mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Usuários ({allUsers.length})</span><span className="sm:hidden">Usu ({allUsers.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 min-w-[80px] px-3 sm:px-4 md:px-6 py-2 sm:py-3 font-bold rounded-xl transition text-xs sm:text-sm md:text-base ${
                activeTab === 'history' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : theme === 'dark' ? 'text-slate-300 hover:text-white hover:bg-white/10' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <History size={14} className="sm:w-4 sm:h-4 md:w-[18px] md:h-[18px] inline mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Histórico ({closedComandas.length})</span><span className="sm:hidden">Hist ({closedComandas.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`flex-1 min-w-[80px] px-3 sm:px-4 md:px-6 py-2 sm:py-3 font-bold rounded-xl transition text-xs sm:text-sm md:text-base ${
                activeTab === 'categories' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : theme === 'dark' ? 'text-slate-300 hover:text-white hover:bg-white/10' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Sparkles size={14} className="sm:w-4 sm:h-4 md:w-[18px] md:h-[18px] inline mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Categorias ({categories.length})</span><span className="sm:hidden">Cat ({categories.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex-1 min-w-[80px] px-3 sm:px-4 md:px-6 py-2 sm:py-3 font-bold rounded-xl transition text-xs sm:text-sm md:text-base ${
                activeTab === 'settings' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : theme === 'dark' ? 'text-slate-300 hover:text-white hover:bg-white/10' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Shield size={14} className="sm:w-4 sm:h-4 md:w-[18px] md:h-[18px] inline mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Config</span><span className="sm:hidden">Conf</span>
            </button>
          </div>

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Product Form */}
            <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-2xl shadow-xl border overflow-hidden transition-colors duration-300`}>
              <div className="p-5 md:p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <h2 className="text-xl font-bold mb-1 flex items-center gap-2">
                  <div className="p-2 bg-white/20 rounded-lg"><Plus size={20}/></div> 
                  Novo Produto
                </h2>
                <p className="text-sm text-blue-100">Cadastre novos itens no catálogo</p>
              </div>
              <div className="p-5 md:p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nome</label>
                <input 
                  type="text" 
                  value={newProdName}
                  onChange={e => setNewProdName(e.target.value)}
                  className="w-full bg-slate-50 border-0 rounded-xl p-3 text-slate-900 font-medium ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition"
                  placeholder="Ex: Coca Cola"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Preço</label>
                  <input 
                    type="number" 
                    step="0.10"
                    value={newProdPrice}
                    onChange={e => setNewProdPrice(e.target.value)}
                    className="w-full bg-slate-50 border-0 rounded-xl p-3 text-slate-900 font-medium ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Categoria</label>
                  <select 
                    value={newProdCat}
                    onChange={e => setNewProdCat(e.target.value)}
                    className="w-full bg-slate-50 border-0 rounded-xl p-3 text-slate-900 font-medium ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition appearance-none"
                    required
                  >
                    <option value="">Selecione uma categoria</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full bg-blue-600 active:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-200 transition transform active:scale-[0.98]">
                Cadastrar
              </button>
            </form>
              </div>
            </div>

          {/* Product List */}
          <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-2xl shadow-xl border overflow-hidden flex flex-col h-[500px] transition-colors duration-300`}>
            <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-purple-500 to-purple-600 text-white">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <ShoppingBag size={20} />
                Catálogo
              </h2>
              <p className="text-sm text-purple-100 mt-1">{products.length} produtos cadastrados</p>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-50 p-2">
              {products.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <ShoppingBag size={40} className="mb-2 opacity-20"/>
                  <p>Lista vazia</p>
                </div>
              ) : (
                products.map((p) => (
                  <div key={p.id} className="p-3 flex justify-between items-center hover:bg-slate-50 rounded-xl transition group">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs">
                        {p.name.substring(0,2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 leading-tight">{p.name}</p>
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-0.5">{p.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-slate-700">{formatCurrency(p.price)}</span>
                      <button 
                        onClick={() => onDeleteProduct(p.id)}
                        className="w-8 h-8 flex items-center justify-center rounded-full text-slate-300 hover:text-red-500 hover:bg-red-50 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
        )}

        {activeTab === 'users' && (
          <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-2xl shadow-xl border overflow-hidden transition-colors duration-300`}>
            <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Shield size={20} />
                Gerenciar Usuários
              </h2>
              <p className="text-sm text-indigo-100 mt-1">Altere as roles dos usuários do sistema</p>
            </div>
            <div className={`${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-50'}`}>
              {allUsers.length === 0 ? (
                <div className={`p-8 text-center ${theme === 'dark' ? 'text-slate-300' : 'text-slate-400'}`}>
                  <Users size={40} className={`mx-auto mb-2 opacity-20 ${theme === 'dark' ? 'text-white' : 'text-slate-400'}`}/>
                  <p className={theme === 'dark' ? 'text-white' : 'text-slate-400'}>Nenhum usuário encontrado</p>
                </div>
              ) : (
                allUsers.filter((user) => user.email !== 'emersonvitorjobs@gmail.com').map((user) => (
                  <div key={user.id} className={`p-3 sm:p-4 transition ${theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'} ${theme === 'dark' ? 'border-slate-700' : 'border-slate-100'} border-b last:border-b-0`}>
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                      {/* User Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500'}`}>
                            {user.email.substring(0,2).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className={`font-bold text-sm sm:text-base ${theme === 'dark' ? 'text-white' : 'text-slate-800'} truncate`}>{user.email}</p>
                            <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'}`}>ID: {user.id.substring(0, 8)}...</p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Controls - Stacked on mobile, inline on desktop */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4">
                        {/* Role Badge */}
                        <div className={`px-3 py-2 rounded-lg font-black text-xs border-2 flex items-center justify-center sm:justify-start ${getRoleColor(user.role)} ${theme === 'dark' ? 'border-opacity-50' : ''}`}>
                          {getRoleIcon(user.role)}
                          <span className="capitalize ml-1">{user.role}</span>
                        </div>
                        
                        {/* Role Select */}
                        <select
                          value={user.role}
                          onChange={(e) => onUpdateUserRole(user.id, e.target.value as Role)}
                          disabled={user.id === currentUserId}
                          className={`px-3 py-2 rounded-lg font-bold text-xs border-2 w-full sm:w-auto ${
                            getRoleColor(user.role)
                          } ${user.id === currentUserId ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${theme === 'dark' ? 'border-opacity-50' : ''}`}
                        >
                          <option value="client">Cliente</option>
                          <option value="waiter">Garçom</option>
                          <option value="kitchen">Cozinha</option>
                          <option value="admin">Admin</option>
                        </select>
                        
                        {/* Impersonation (only for current user) */}
                        {user.id === currentUserId && (
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                            <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'} text-center sm:text-left`}>(Você)</span>
                            <select
                              value={impersonatedRole || 'admin'}
                              onChange={(e) => {
                                const value = e.target.value as Role;
                                if (value === 'admin') {
                                  onImpersonateRole(null);
                                } else {
                                  onImpersonateRole(value);
                                }
                              }}
                              className={`px-3 py-2 rounded-lg font-bold text-xs border-2 w-full sm:w-auto ${theme === 'dark' ? 'bg-purple-900/30 text-purple-200 border-purple-500/40' : 'bg-purple-50 text-purple-800 border-purple-200'}`}
                            >
                              <option value="admin">Ver como: Admin</option>
                              <option value="waiter">Ver como: Garçom</option>
                              <option value="kitchen">Ver como: Cozinha</option>
                              <option value="client">Ver como: Cliente</option>
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-2xl shadow-xl border overflow-hidden transition-colors duration-300`}>
            <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <History size={20} />
                Histórico de Comandas ({historyPeriodHours}h)
              </h2>
              <p className="text-sm text-indigo-100 mt-1">{closedComandas.length} comandas fechadas nas últimas {historyPeriodHours} horas</p>
            </div>
            <div className={`divide-y ${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-100'} max-h-[70vh] overflow-y-auto`}>
              {closedComandas.length === 0 ? (
                <div className={`p-8 text-center ${theme === 'dark' ? 'text-slate-300' : 'text-slate-400'}`}>
                  <Receipt size={40} className="mx-auto mb-2 opacity-20"/>
                  <p className={theme === 'dark' ? 'text-white' : 'text-slate-400'}>Nenhuma comanda fechada ainda</p>
                </div>
              ) : (
                closedComandas.map((comanda) => {
                  const closedDate = comanda.closedAt?.seconds 
                    ? new Date(comanda.closedAt.seconds * 1000)
                    : null;
                  const createdDate = comanda.createdAt?.seconds
                    ? new Date(comanda.createdAt.seconds * 1000)
                    : null;
                  
                  return (
                    <div key={comanda.id} className={`p-4 sm:p-5 transition ${theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'} ${theme === 'dark' ? 'border-slate-700' : 'border-slate-100'} border-b last:border-b-0`}>
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                        {/* Info Principal */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg flex-shrink-0 ${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-700'}`}>
                              {comanda.tableNumber}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className={`font-bold text-base sm:text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                  Mesa {comanda.tableNumber}
                                </h3>
                                {comanda.paymentMethod === 'no_payment' ? (
                                  <span className={`px-2 py-1 rounded-lg text-xs font-bold ${theme === 'dark' ? 'bg-red-900/30 text-red-300 border border-red-700/50' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                                    <Ban size={12} className="inline mr-1" /> Sem Pagamento
                                  </span>
                                ) : (
                                  <span className={`px-2 py-1 rounded-lg text-xs font-bold ${
                                    comanda.paymentMethod === 'pix' 
                                      ? theme === 'dark' ? 'bg-emerald-900/30 text-emerald-300 border border-emerald-700/50' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : comanda.paymentMethod === 'card'
                                      ? theme === 'dark' ? 'bg-blue-900/30 text-blue-300 border border-blue-700/50' : 'bg-blue-50 text-blue-700 border border-blue-200'
                                      : theme === 'dark' ? 'bg-slate-700 text-slate-300 border border-slate-600' : 'bg-slate-100 text-slate-700 border border-slate-200'
                                  }`}>
                                    {comanda.paymentMethod === 'pix' ? '💳 PIX' : comanda.paymentMethod === 'card' ? '💳 Cartão' : '💵 Dinheiro'}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                  {closedDate 
                                    ? closedDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                                    : 'Data não disponível'}
                                </span>
                                {createdDate && (
                                  <>
                                    <span className={theme === 'dark' ? 'text-slate-600' : 'text-slate-300'}>•</span>
                                    <span className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                      Aberta: {createdDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Itens */}
                          {comanda.items.length > 0 && (
                            <div className={`mt-3 p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700/30 border-slate-600' : 'bg-slate-50 border-slate-200'} border`}>
                              <p className={`text-xs font-bold mb-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} uppercase`}>
                                {comanda.items.length} {comanda.items.length === 1 ? 'item' : 'itens'}
                              </p>
                              <div className="space-y-1 max-h-32 overflow-y-auto">
                                {comanda.items.map((item, idx) => (
                                  <div key={idx} className={`text-xs ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} flex justify-between`}>
                                    <span>{item.quantity}x {item.name}</span>
                                    <span className={theme === 'dark' ? 'text-white' : 'text-slate-900'}>{formatCurrency(item.price * item.quantity)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Desconto */}
                          {comanda.discount && comanda.discount > 0 && (
                            <div className={`mt-2 p-2 rounded-lg flex items-center gap-2 ${theme === 'dark' ? 'bg-orange-900/20 border-orange-700/50' : 'bg-orange-50 border-orange-200'} border`}>
                              <Percent size={14} className={theme === 'dark' ? 'text-orange-300' : 'text-orange-600'} />
                              <span className={`text-xs font-bold ${theme === 'dark' ? 'text-orange-300' : 'text-orange-700'}`}>
                                Desconto: {formatCurrency(comanda.discount)}
                              </span>
                              {comanda.discountCode && (
                                <span className={`text-[10px] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} ml-auto`}>
                                  Código: {comanda.discountCode}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Sem Pagamento - Motivo */}
                          {comanda.paymentMethod === 'no_payment' && comanda.noPaymentReason && (
                            <div className={`mt-2 p-2 rounded-lg ${theme === 'dark' ? 'bg-red-900/20 border-red-700/50' : 'bg-red-50 border-red-200'} border`}>
                              <p className={`text-xs font-bold mb-1 ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                                <Ban size={12} className="inline mr-1" /> Motivo:
                              </p>
                              <p className={`text-xs ${theme === 'dark' ? 'text-red-200' : 'text-red-600'}`}>{comanda.noPaymentReason}</p>
                              {comanda.noPaymentCode && (
                                <p className={`text-[10px] mt-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                  Código: {comanda.noPaymentCode}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Total */}
                        <div className={`text-right flex-shrink-0 ${theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-50'} px-3 sm:px-4 py-2 rounded-lg border ${theme === 'dark' ? 'border-slate-600' : 'border-slate-200'}`}>
                          <p className={`text-[10px] ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} uppercase font-bold mb-1`}>Total</p>
                          <p className={`text-xl sm:text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                            {formatCurrency(comanda.total)}
                          </p>
                          {comanda.discount && comanda.discount > 0 && (
                            <p className={`text-xs line-through ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} mt-1`}>
                              {formatCurrency(comanda.total + comanda.discount)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Form */}
            <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-2xl shadow-xl border overflow-hidden transition-colors duration-300`}>
              <div className="p-5 md:p-6 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
                <h2 className="text-xl font-bold mb-1 flex items-center gap-2">
                  <div className="p-2 bg-white/20 rounded-lg"><Plus size={20}/></div> 
                  Nova Categoria
                </h2>
                <p className="text-sm text-indigo-100">Cadastre novas categorias para organizar produtos</p>
              </div>
              <div className="p-5 md:p-6">
                <form onSubmit={handleAddCategory} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nome da Categoria</label>
                    <input 
                      type="text" 
                      value={newCategoryName}
                      onChange={e => setNewCategoryName(e.target.value)}
                      className="w-full bg-slate-50 border-0 rounded-xl p-3 text-slate-900 font-medium ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition"
                      placeholder="Ex: Bebidas, Lanches, Porções..."
                      required
                    />
                  </div>
                  <button type="submit" className="w-full bg-indigo-600 active:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-200 transition transform active:scale-[0.98]">
                    Cadastrar Categoria
                  </button>
                </form>
              </div>
            </div>

            {/* Category List */}
            <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-2xl shadow-xl border overflow-hidden flex flex-col h-[500px] transition-colors duration-300`}>
              <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <Sparkles size={20} />
                  Categorias Cadastradas
                </h2>
                <p className="text-sm text-indigo-100 mt-1">{categories.length} categorias cadastradas</p>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-slate-50 p-2">
                {categories.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <Sparkles size={40} className="mb-2 opacity-20"/>
                    <p>Nenhuma categoria cadastrada</p>
                    <p className="text-xs mt-1">Cadastre uma categoria para começar</p>
                  </div>
                ) : (
                  categories.map((cat) => (
                    <div key={cat.id} className="p-3 flex justify-between items-center hover:bg-slate-50 rounded-xl transition group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-500 font-bold text-xs">
                          {cat.name.substring(0,2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 leading-tight">{cat.name}</p>
                          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-0.5">
                            {products.filter(p => p.category === cat.name).length} produtos
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          if (confirm(`Tem certeza que deseja excluir a categoria "${cat.name}"?`)) {
                            onDeleteCategory(cat.id);
                          }
                        }}
                        className="w-8 h-8 flex items-center justify-center rounded-full text-slate-300 hover:text-red-500 hover:bg-red-50 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-2xl shadow-xl border overflow-hidden transition-colors duration-300`}>
            <div className="p-5 border-b border-slate-100 bg-gradient-to-r from-purple-500 to-purple-600 text-white">
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Shield size={20} />
                Configurações
              </h2>
              <p className="text-sm text-purple-100 mt-1">Gerencie códigos de autorização</p>
            </div>
            <div className="p-5 sm:p-6 space-y-4">
              <div>
                <label className={`block text-sm font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'} mb-2`}>
                  Código de Desconto/Admin
                </label>
                <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} mb-3`}>
                  Este código será usado para autorizar descontos e encerramentos sem pagamento.
                </p>
                {currentDiscountCode && (
                  <div className={`mb-3 p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700/50 border-slate-600' : 'bg-slate-50 border-slate-200'} border`}>
                    <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} mb-1`}>Código atual:</p>
                    <p className={`font-mono font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{currentDiscountCode}</p>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value)}
                    placeholder="Digite o novo código"
                    className={`flex-1 p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-white ring-slate-600' : 'bg-slate-50 text-slate-900 ring-slate-200'} border-0 ring-1 focus:ring-2 focus:ring-purple-500 outline-none`}
                  />
                  <button
                    onClick={handleSaveDiscountCode}
                    className="px-4 sm:px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition"
                  >
                    Salvar
                  </button>
                </div>
              </div>

              <div className="mt-6">
                <label className={`block text-sm font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'} mb-2`}>
                  Período de Histórico (horas)
                </label>
                <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} mb-3`}>
                  Configure quantas horas atrás o histórico de comandas e vendas deve considerar. Padrão: 72 horas.
                </p>
                <div className={`mb-3 p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700/50 border-slate-600' : 'bg-slate-50 border-slate-200'} border`}>
                  <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} mb-1`}>Período atual:</p>
                  <p className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{historyPeriodHours} horas</p>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    value={newHistoryPeriodHours}
                    onChange={(e) => setNewHistoryPeriodHours(e.target.value)}
                    placeholder="Digite o número de horas"
                    className={`flex-1 p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-white ring-slate-600' : 'bg-slate-50 text-slate-900 ring-slate-200'} border-0 ring-1 focus:ring-2 focus:ring-purple-500 outline-none`}
                  />
                  <button
                    onClick={handleSaveHistoryPeriod}
                    className="px-4 sm:px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition"
                  >
                    Salvar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

