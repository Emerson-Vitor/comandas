import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { 
  signInAnonymously, 
  onAuthStateChanged,
  signInWithCustomToken,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  onSnapshot, 
  serverTimestamp,
  deleteDoc,
  getDoc,
  setDoc
} from 'firebase/firestore';
import { auth, db, appId, initialAuthToken } from './config/firebase';
import { Product, Comanda, OrderItem, Role, UserRole, TableAlert, Category } from './types';
import AdminView from './pages/AdminView';
import WaiterView from './pages/WaiterView';
import KitchenView from './pages/KitchenView';
import ClientView from './pages/ClientView';
import SecretAdminView from './pages/SecretAdminView';
import ThemeToggle from './components/ThemeToggle';
import { useTheme } from './contexts/ThemeContext';

// Email do admin padrão
const ADMIN_EMAIL = 'emersonvitorjobs@gmail.com';

// Função para obter ou criar role do usuário
const getUserRole = async (userId: string, email: string | null): Promise<Role> => {
  const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
  const userDocRef = doc(usersRef, userId);
  const userDoc = await getDoc(userDocRef);

  if (userDoc.exists()) {
    const data = userDoc.data() as UserRole;
    return data.role;
  } else {
    // Novo usuário - definir role padrão
    const defaultRole: Role = email === ADMIN_EMAIL ? 'admin' : 'client';
    await setDoc(userDocRef, {
      email: email || 'anonymous',
      role: defaultRole,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return defaultRole;
  }
};

export default function App() {
  const { theme } = useTheme();
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<Role | null>(null);
  const [impersonatedRole, setImpersonatedRole] = useState<Role | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  
  // App State
  const [products, setProducts] = useState<Product[]>([]);
  const [comandas, setComandas] = useState<Comanda[]>([]);
  const [tableAlerts, setTableAlerts] = useState<TableAlert[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth & Role Init
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (initialAuthToken) {
          await signInWithCustomToken(auth, initialAuthToken);
        }
      } catch (err: any) {
        console.error('Erro na autenticação inicial', err);
        setAuthError(err?.message || 'Erro ao autenticar');
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthChecked(true);
      
      if (u) {
        // Obter role do usuário
        const email = u.email;
        const role = await getUserRole(u.uid, email);
        setUserRole(role);
      } else {
        setUserRole(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSignInGoogle = async () => {
    try {
      setAuthError(null);
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error('Erro ao autenticar com Google', err);
      setAuthError(err?.message || 'Erro ao autenticar com Google');
    }
  };

  const handleSignInAnonymous = async () => {
    try {
      setAuthError(null);
      await signInAnonymously(auth);
    } catch (err: any) {
      console.error('Erro ao autenticar anonimamente', err);
      setAuthError(err?.message || 'Erro ao autenticar anonimamente');
    }
  };

  // Verificar se há parâmetro de comanda na URL (modo cliente sem login)
  const urlParams = new URLSearchParams(window.location.search);
  const comandaIdFromUrl = urlParams.get('comanda');
  const mesaFromUrl = urlParams.get('mesa');
  const isClientMode = !!(comandaIdFromUrl || mesaFromUrl);

  // Categorias - sempre carregar (independente de usuário)
  useEffect(() => {
    const categoriesRef = collection(db, 'artifacts', appId, 'public', 'data', 'categories');
    const unsubCategories = onSnapshot(categoriesRef, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
      items.sort((a, b) => a.name.localeCompare(b.name)); // Ordenar alfabeticamente
      setCategories(items);
    }, (err) => console.error('Err categories', err));
    
    return () => unsubCategories();
  }, []);

  // Data Listeners - Carregar comandas mesmo sem login se houver parâmetro na URL
  useEffect(() => {
    // Sem usuário e sem modo cliente -> não carrega nada
    if (!user && !isClientMode) return;

    const unsubscribers: Array<() => void> = [];

    // Comandas (sempre que houver usuário ou cliente via URL)
    const comandasRef = collection(db, 'artifacts', appId, 'public', 'data', 'comandas');
    const unsubComandas = onSnapshot(comandasRef, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comanda));
      items.sort((a, b) => {
        if (a.status === 'open' && b.status === 'closed') return -1;
        if (a.status === 'closed' && b.status === 'open') return 1;
        return 0; 
      });
      setComandas(items);
      setLoading(false);
    }, (err) => console.error("Err comandas", err));
    unsubscribers.push(unsubComandas);

    // Produtos (para cardápio do cliente também)
      const productsRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
      const unsubProducts = onSnapshot(productsRef, (snapshot) => {
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setProducts(items);
      }, (err) => console.error("Err products", err));
    unsubscribers.push(unsubProducts);

    // Alertas de mesa (pedido de reabertura/chamada)
    const alertsRef = collection(db, 'artifacts', appId, 'public', 'data', 'tableAlerts');
    const unsubAlerts = onSnapshot(alertsRef, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TableAlert));
      setTableAlerts(items);
    }, (err) => console.error('Err alerts', err));
    unsubscribers.push(unsubAlerts);

    return () => {
      unsubscribers.forEach((fn) => fn());
    };
  }, [user, isClientMode]);

  // Autenticar automaticamente visitante em modo cliente para permitir solicitações
  useEffect(() => {
    if (isClientMode && authChecked && !user) {
      signInAnonymously(auth).catch((err: any) => {
        console.error('Erro ao autenticar visitante', err);
        setAuthError(err?.message || 'Erro ao autenticar visitante');
      });
    }
  }, [isClientMode, authChecked, user]);

  // --- Actions ---

  const addProduct = async (name: string, price: number, category: string) => {
    if (!user) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'products'), {
      name, price, category
    });
  };

  const createComanda = async () => {
    if (!user) return;
    
    // Verificar se todas as comandas estão fechadas
    const hasOpenComandas = comandas.some(c => c.status === 'open');
    
    // Buscar ou criar o próximo número de comanda no config
    const configRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'comandaCounter');
    const configDoc = await getDoc(configRef);
    
    let nextNumber = 1;
    
    // Se todas as comandas estão fechadas, reiniciar o contador
    if (!hasOpenComandas) {
      nextNumber = 1;
    } else if (configDoc.exists()) {
      const data = configDoc.data();
      nextNumber = (data.nextNumber || 0) + 1;
      if (nextNumber > 9999) {
        return alert('Limite de comandas atingido (9999)!');
      }
    }
    
    // Formatar número como 0001, 0002, etc.
    const comandaNumber = nextNumber.toString().padStart(4, '0');
    
    // Atualizar o contador no config
    await setDoc(configRef, { nextNumber }, { merge: true });
    
    // Criar a comanda com o número sequencial
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'comandas'), {
      tableNumber: comandaNumber,
      status: 'open',
      items: [],
      total: 0,
      createdAt: serverTimestamp()
    });
  };

  const addItemToComanda = async (comandaId: string, product: Product, qty: number, obs: string) => {
    const comanda = comandas.find(c => c.id === comandaId);
    if (!comanda) return;

    const newItem: OrderItem = {
      id: Math.random().toString(36).substr(2, 9),
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
      status: 'preparing',
      observation: obs,
      timestamp: new Date().toISOString()
    };

    const updatedItems = [...comanda.items, newItem];
    const newTotal = updatedItems.reduce((acc, item) => acc + (item.status !== 'cancelled' ? item.price * item.quantity : 0), 0);

    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'comandas', comandaId), {
      items: updatedItems,
      total: newTotal
    });
  };

  const updateItemStatus = async (comandaId: string, itemId: string, newStatus: OrderItem['status']) => {
    const comanda = comandas.find(c => c.id === comandaId);
    if (!comanda) return;

    const updatedItems = comanda.items.map(item => 
      item.id === itemId ? { ...item, status: newStatus } : item
    );
    
    // Recalculate total just in case of cancellation
    const newTotal = updatedItems.reduce((acc, item) => acc + (item.status !== 'cancelled' ? item.price * item.quantity : 0), 0);

    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'comandas', comandaId), {
      items: updatedItems,
      total: newTotal
    });
  };

  const closeComanda = async (
    comandaId: string, 
    paymentMethod: 'pix' | 'cash' | 'card' | 'no_payment',
    discount?: number,
    discountCode?: string,
    noPaymentReason?: string,
    noPaymentCode?: string
  ) => {
    const comanda = comandas.find(c => c.id === comandaId);
    if (!comanda) return;

    let finalTotal = comanda.total;
    if (discount && discount > 0) {
      finalTotal = Math.max(0, comanda.total - discount);
    }

    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'comandas', comandaId), {
      status: 'closed',
      paymentMethod,
      total: finalTotal,
      discount: discount || 0,
      discountCode: discountCode || null,
      noPaymentReason: noPaymentReason || null,
      noPaymentCode: noPaymentCode || null,
      closedAt: serverTimestamp()
    });
  };

  const deleteProduct = async (id: string) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', id));
  };

  const addCategory = async (name: string): Promise<void> => {
    if (!user) {
      throw new Error('Você precisa estar logado para cadastrar categorias!');
    }
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'categories'), {
        name: name.trim(),
        createdAt: serverTimestamp()
      });
    } catch (err: any) {
      console.error('Erro ao cadastrar categoria:', err);
      throw new Error('Erro ao cadastrar categoria: ' + (err.message || 'Erro desconhecido'));
    }
  };

  const deleteCategory = async (id: string) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'categories', id));
  };

  const updateUserRole = async (userId: string, newRole: Role) => {
    if (!user || userRole !== 'admin') return;
    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
    await updateDoc(doc(usersRef, userId), {
      role: newRole,
      updatedAt: serverTimestamp()
    });
  };

  const sendTableAlert = async (tableNumber: string, reason: TableAlert['reason'] = 'closed_access') => {
    if (!tableNumber) return;
    // Evita duplicar alertas da mesma mesa pendentes
    const alreadyPending = tableAlerts.some(
      (alert) => alert.tableNumber === tableNumber && alert.status === 'pending'
    );
    if (alreadyPending) return;

    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'tableAlerts'), {
      tableNumber,
      reason,
      status: 'pending',
      source: 'client',
      createdAt: serverTimestamp()
    });
  };

  const resolveTableAlert = async (alertId: string) => {
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'tableAlerts', alertId));
  };

  const handleSignOut = async () => {
    setImpersonatedRole(null);
    await signOut(auth);
  };

  const effectiveRole = impersonatedRole || userRole;

  // Verificar se está na rota secreta /secret/admin
  const isSecretAdminRoute = window.location.pathname === '/secret/admin';
  if (isSecretAdminRoute) {
    // Verificar se o usuário está autenticado e é admin
    if (!authChecked) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
          Verificando autenticação...
        </div>
      );
    }
    
    // Verificar se é o admin especial
    if (!user || user.email !== ADMIN_EMAIL) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">🔒 Acesso Negado</h1>
            <p className="text-gray-400">Esta página é restrita apenas para o administrador principal.</p>
          </div>
        </div>
      );
    }
    
    return <SecretAdminView 
      products={products}
      comandas={comandas}
      categories={categories}
      tableAlerts={tableAlerts}
    />;
  }

  // Se houver parâmetro de comanda/mesa na URL, mostrar ClientView sem login
  if (isClientMode) {
    // Aguardar carregar comandas antes de mostrar
    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
          Carregando comanda...
        </div>
      );
    }
    
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-slate-800">
        <ClientView 
          comandas={comandas} 
          comandaId={comandaIdFromUrl || undefined}
          tableNumber={mesaFromUrl || undefined}
          products={products}
          onSendTableAlert={sendTableAlert}
        />
      </div>
    );
  }

  // --- Render Helpers ---

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        Verificando autenticação...
      </div>
    );
  }

  // Se não houver parâmetro de URL e não estiver logado, mostrar tela de login
  if (!user) {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900' : 'bg-gradient-to-br from-slate-50 to-slate-100'} ${theme === 'dark' ? 'text-white' : 'text-slate-900'} flex flex-col items-center justify-center p-6 transition-colors duration-300`}>
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>
        <h1 className="text-3xl font-black mb-6">Controle de Comanda</h1>
        <div className="space-y-3 w-full max-w-sm">
          <button
            onClick={handleSignInGoogle}
            className={`w-full ${theme === 'dark' ? 'bg-white text-slate-900' : 'bg-slate-900 text-white'} py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2`}
          >
            Entrar com Google
          </button>
          <button
            onClick={handleSignInAnonymous}
            className={`w-full ${theme === 'dark' ? 'bg-slate-800 text-white' : 'bg-white text-slate-900 border border-slate-200'} py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2`}
          >
            Entrar como convidado
          </button>
          {authError && (
            <div className={`text-sm ${theme === 'dark' ? 'text-red-300 bg-red-900/30 border-red-700' : 'text-red-600 bg-red-50 border-red-200'} border rounded-lg p-3`}>
              {authError}
            </div>
          )}
          <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} text-center`}>
            Ative o login Google no Firebase Console &gt; Authentication &gt; Sign-in method.
          </p>
        </div>
      </div>
    );
  }

  if (loading || !userRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        Carregando sistema...
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-gray-50 text-slate-800'} flex flex-col font-sans transition-colors duration-300`}>
      
      {/* Header com logout */}
      <div className={`${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white border-b border-slate-200 text-slate-800'} p-2 sm:p-3 flex justify-between items-center shadow-md transition-colors duration-300 relative`}>
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`md:hidden p-2 rounded-lg ${theme === 'dark' ? 'text-white hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'} transition`}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="min-w-0">
            <span className={`text-[10px] sm:text-xs ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'} uppercase font-bold`}>Role:</span>
            <span className="ml-1 sm:ml-2 font-bold capitalize text-sm sm:text-base">
              {userRole}
              {impersonatedRole && impersonatedRole !== userRole && (
                <span className={`ml-1 sm:ml-2 text-[10px] sm:text-xs font-semibold px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg border ${
                  theme === 'dark' 
                    ? 'bg-orange-500/20 text-orange-200 border-orange-500/40' 
                    : 'bg-orange-500/20 text-orange-600 border-orange-200'
                }`}>
                  vendo como {impersonatedRole}
                </span>
              )}
            </span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-3">
          <span className={`text-sm ${theme === 'dark' ? 'text-slate-200' : 'text-slate-600'}`}>{user.email || 'Anônimo'}</span>
          {impersonatedRole && impersonatedRole !== userRole && (
            <button
              onClick={() => setImpersonatedRole(null)}
              className={`px-3 py-2 rounded-lg text-xs font-bold border ${
                theme === 'dark' 
                  ? 'bg-orange-500/20 text-orange-200 border-orange-500/40 hover:bg-orange-500/30' 
                  : 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100'
              } transition`}
            >
              Voltar para admin
            </button>
          )}
          <ThemeToggle />
          <button
            onClick={handleSignOut}
            className={`px-4 py-2 ${theme === 'dark' ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-900'} rounded-lg text-sm font-medium transition`}
          >
            Sair
          </button>
        </div>
        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className={`md:hidden ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} border-b shadow-lg transition-colors duration-300`}>
          <div className="p-4 space-y-3">
            <div className="pb-3 border-b border-slate-200 dark:border-slate-700">
              <p className={`text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} uppercase font-bold mb-1`}>Email</p>
              <p className={`text-sm ${theme === 'dark' ? 'text-white' : 'text-slate-900'} font-medium break-all`}>{user.email || 'Anônimo'}</p>
            </div>
            {impersonatedRole && impersonatedRole !== userRole && (
              <button
                onClick={() => {
                  setImpersonatedRole(null);
                  setMobileMenuOpen(false);
                }}
                className={`w-full px-3 py-2 rounded-lg text-xs font-bold border ${
                  theme === 'dark' 
                    ? 'bg-orange-500/20 text-orange-200 border-orange-500/40 hover:bg-orange-500/30' 
                    : 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100'
                } transition`}
              >
                Voltar para admin
              </button>
            )}
            <button
              onClick={() => {
                handleSignOut();
                setMobileMenuOpen(false);
              }}
              className={`w-full px-4 py-2 ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-900'} rounded-lg text-sm font-medium transition`}
            >
              Sair
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area - Mostra apenas a view correspondente à role */}
      <div className="flex-1 overflow-hidden relative w-full max-w-[100vw] h-full">
        {effectiveRole === 'admin' && (
          <AdminView 
            products={products} 
            comandas={comandas} 
            categories={categories}
            onAddProduct={addProduct} 
            onDeleteProduct={deleteProduct}
            onAddCategory={addCategory}
            onDeleteCategory={deleteCategory}
            onUpdateUserRole={updateUserRole}
            currentUserId={user.uid}
            onImpersonateRole={(role: Role | null) => {
              if (userRole !== 'admin') return;
              setImpersonatedRole(role);
            }}
            impersonatedRole={impersonatedRole}
          />
        )}
        {effectiveRole === 'waiter' && (
          <WaiterView 
            products={products} 
            comandas={comandas} 
            onCreateComanda={createComanda} 
            onAddItem={addItemToComanda} 
            onCloseComanda={closeComanda} 
            tableAlerts={tableAlerts}
            onResolveAlert={resolveTableAlert}
            onUpdateStatus={updateItemStatus}
          />
        )}
        {effectiveRole === 'kitchen' && (
          <KitchenView 
            comandas={comandas} 
            onUpdateStatus={updateItemStatus} 
          />
        )}
        {effectiveRole === 'client' && (
          <ClientView 
            comandas={comandas} 
            products={products}
            onSendTableAlert={sendTableAlert}
          />
        )}
      </div>
    </div>
  );
}
