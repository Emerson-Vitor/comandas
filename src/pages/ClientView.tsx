import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { UtensilsCrossed, ChevronRight, LogOut, Clock, Receipt, ShoppingBag, BellRing, LayoutGrid, Info } from 'lucide-react';
import { Comanda, Product, TableAlert } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import ClientStatusStepper from '../components/ClientStatusStepper';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

interface ClientViewProps {
  comandas: Comanda[];
  comandaId?: string;
  tableNumber?: string;
  products: Product[];
  onSendTableAlert: (tableNumber: string, reason?: TableAlert['reason']) => Promise<void> | void;
  tableAlerts: TableAlert[];
}

export default function ClientView({ comandas, comandaId, tableNumber, products, onSendTableAlert, tableAlerts }: ClientViewProps) {
  const { theme } = useTheme();
  const [tableSearch, setTableSearch] = useState('');
  const [myComanda, setMyComanda] = useState<Comanda | null>(null);
  const [activeTab, setActiveTab] = useState<'status' | 'menu'>('status');
  const [closedTable, setClosedTable] = useState<string | null>(null);
  const [requestMessage, setRequestMessage] = useState<string | null>(null);
  const [isRequesting, setIsRequesting] = useState(false);
  const [lastAlertTable, setLastAlertTable] = useState<string | null>(null);

  const requestAttentionForTable = useCallback(async (table: string) => {
    if (!table) return;

    const hasPending = tableAlerts.some(
      (alert) => alert.tableNumber === table && alert.status === 'pending'
    );

    if (hasPending || lastAlertTable === table) {
      setRequestMessage('Já avisamos o garçom. Aguarde um instante.');
      return;
    }

    setIsRequesting(true);
    try {
      await onSendTableAlert(table, 'closed_access');
      setLastAlertTable(table);
      setRequestMessage('Comanda fechada. Avisamos o garçom. Aguarde...');
    } catch (err) {
      console.error('Erro ao solicitar garçom', err);
      setRequestMessage('Não conseguimos avisar agora. Tente novamente.');
    } finally {
      setIsRequesting(false);
    }
  }, [onSendTableAlert, tableAlerts, lastAlertTable]);

  // Buscar comanda por ID ou número da mesa da URL
  useEffect(() => {
    setRequestMessage(null);
    setClosedTable(null);

    const candidate = comandaId
      ? comandas.find((c) => c.id === comandaId)
      : tableNumber
        ? comandas.find((c) => c.tableNumber === tableNumber)
        : undefined;

    if (!candidate) {
      setMyComanda(null);
      return;
    }

    if (candidate.status === 'open') {
      setMyComanda(candidate);
      setActiveTab('status');
      setClosedTable(null);
    } else {
      setMyComanda(null);
      setClosedTable(candidate.tableNumber);
      requestAttentionForTable(candidate.tableNumber);
    }
  }, [comandas, comandaId, tableNumber, requestAttentionForTable]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const found = comandas.find((c) => c.tableNumber === tableSearch);

    // Atualizar URL sem recarregar a página
    const url = new URL(window.location.href);
    url.searchParams.set('mesa', tableSearch);
    window.history.pushState({}, '', url);

    if (found && found.status === 'open') {
      setMyComanda(found);
      setClosedTable(null);
      setActiveTab('status');
    } else if (found && found.status === 'closed') {
      setMyComanda(null);
      setClosedTable(found.tableNumber);
      setActiveTab('status');
      requestAttentionForTable(found.tableNumber);
    } else {
      setMyComanda(null);
      setClosedTable(null);
      alert('Mesa não encontrada ou comanda inexistente.');
    }
  };

  const renderStatusView = () => {
    if (!myComanda) {
      return (
        <div className={`min-h-[70vh] ${theme === 'dark' ? 'bg-gradient-to-br from-slate-900 to-slate-800' : 'bg-gradient-to-br from-green-50 to-blue-50'} flex flex-col items-center justify-center p-6 ${theme === 'dark' ? 'text-white' : 'text-slate-900'} relative overflow-hidden transition-colors duration-300`}>
          <div className={`absolute top-10 left-10 w-32 h-32 ${theme === 'dark' ? 'bg-blue-500' : 'bg-blue-200'} rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse`}></div>
          <div className={`absolute bottom-10 right-10 w-32 h-32 ${theme === 'dark' ? 'bg-purple-500' : 'bg-purple-200'} rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000`}></div>

          <div className="w-full max-w-sm relative z-10 text-center">
            <div className={`mb-8 inline-flex p-5 ${theme === 'dark' ? 'bg-white/5 backdrop-blur-md ring-white/10' : 'bg-white/80 backdrop-blur-sm ring-slate-200'} rounded-[2rem] shadow-2xl ring-1`}>
              <UtensilsCrossed size={48} className="text-orange-500" />
            </div>
            
            <h1 className="text-2xl sm:text-4xl font-black mb-3 tracking-tight">Bem-vindo!</h1>
            <p className={`${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'} mb-6 sm:mb-10 text-sm sm:text-lg leading-relaxed px-2`}>
              {closedTable
                ? `A comanda da mesa ${closedTable} está fechada. Avisamos o garçom para abrir novamente.`
                : comandaId || tableNumber 
                  ? 'Comanda não encontrada ou fechada. Digite o número da mesa para buscar.' 
                  : 'Acompanhe seu pedido em tempo real. Digite sua mesa para começar.'}
            </p>

            <form onSubmit={handleSearch} className="relative group">
              <input 
                type="tel" 
                className={`w-full ${theme === 'dark' ? 'bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:bg-white/10' : 'bg-white/90 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:bg-white'} border-2 p-4 sm:p-5 rounded-2xl text-center text-2xl sm:text-3xl font-black outline-none focus:border-orange-500 transition-all backdrop-blur-sm shadow-xl`}
                placeholder="00"
                value={tableSearch}
                onChange={e => setTableSearch(e.target.value)}
                autoFocus
              />
              <button 
                type="submit"
                className="absolute right-2 top-2 bottom-2 bg-orange-500 hover:bg-orange-400 text-white aspect-square rounded-xl flex items-center justify-center transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-90 w-12 sm:w-auto" 
                disabled={!tableSearch}
              >
                <ChevronRight size={20} className="sm:w-7 sm:h-7" />
              </button>
            </form>

            {closedTable && (
              <div className={`mt-6 p-4 rounded-2xl border ${theme === 'dark' ? 'bg-black/30 border-orange-500/30 text-white' : 'bg-orange-50 border-orange-200 text-orange-800'} shadow-xl`}>
                <div className="font-bold text-sm mb-1">Mesa {closedTable} está fechada</div>
                <p className="text-sm mb-3">{requestMessage || 'Chamando o garçom para abrir a comanda. Aguarde...'}</p>
                <button
                  onClick={() => requestAttentionForTable(closedTable)}
                  disabled={isRequesting}
                  className={`w-full flex items-center justify-center gap-2 rounded-xl font-bold py-3 ${theme === 'dark' ? 'bg-orange-500 text-white hover:bg-orange-400' : 'bg-orange-600 text-white hover:bg-orange-500'} disabled:opacity-60 transition`}
                >
                  <BellRing size={18} className="text-white" />
                  {isRequesting ? 'Chamando...' : 'Avisar novamente'}
                </button>
              </div>
            )}
            
            <p className={`mt-12 text-[10px] ${theme === 'dark' ? 'text-white/20' : 'text-slate-400'} uppercase tracking-[0.3em] font-bold`}>Bar Manager MVP</p>
          </div>
        </div>
      );
    }

    return (
      <div className={`h-full ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'} flex flex-col font-sans transition-colors duration-300`}>
        <div className={`${theme === 'dark' ? 'bg-slate-900' : 'bg-gradient-to-br from-green-600 to-green-700'} text-white p-4 sm:p-6 pt-8 sm:pt-12 pb-16 sm:pb-24 rounded-b-[2rem] sm:rounded-b-[2.5rem] relative shadow-2xl overflow-hidden shrink-0`}>
          <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px'}}></div>
          
          <div className="relative z-10 flex justify-between items-start">
            <div className="flex-1 min-w-0">
              <div className="text-orange-400 font-bold text-[10px] uppercase tracking-widest mb-1 flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div> Mesa Aberta
              </div>
              <h1 className="text-2xl sm:text-3xl font-black truncate">Mesa {myComanda.tableNumber}</h1>
            </div>
            <button 
              onClick={() => {
                setMyComanda(null);
                const url = new URL(window.location.href);
                url.searchParams.delete('comanda');
                url.searchParams.delete('mesa');
                window.history.pushState({}, '', url);
              }} 
              className={`p-2 sm:p-3 rounded-full transition text-slate-300 flex-shrink-0 ${theme === 'dark' ? 'bg-white/10 hover:bg-white/15' : 'bg-white/10 hover:bg-white/20'}`}
            >
              <LogOut size={16} className="sm:w-[18px] sm:h-[18px]" />
            </button>
          </div>

          <div className="relative z-10 mt-4 sm:mt-6 text-center">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Consumo Atual</p>
            <div className="flex items-start justify-center gap-1">
              <span className="text-base sm:text-xl text-slate-500 font-bold mt-1 sm:mt-2">R$</span>
              <span className="text-4xl sm:text-7xl font-black tracking-tighter text-white">
                {Math.floor(myComanda.total)},<span className="text-2xl sm:text-4xl">{myComanda.total.toFixed(2).split('.')[1]}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 sm:px-5 -mt-6 sm:-mt-12 pb-20 sm:pb-28 relative z-20 space-y-2 sm:space-y-4">
          <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-1 sm:mb-2">
            <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm border flex items-center gap-2 sm:gap-3`}>
              <div className="p-2 sm:p-2.5 bg-blue-50 text-blue-500 rounded-full flex-shrink-0"><Clock size={16} className="sm:w-[18px] sm:h-[18px]"/></div>
              <div className="min-w-0">
                <p className={`text-[9px] sm:text-[10px] uppercase font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-400'}`}>Início</p>
                <p className={`text-xs font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-700'} truncate`}>
                  {myComanda.createdAt && myComanda.createdAt.seconds 
                    ? new Date(myComanda.createdAt.seconds * 1000).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) 
                    : '--:--'}
                </p> 
              </div>
            </div>
            <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm border flex items-center gap-2 sm:gap-3`}>
              <div className="p-2 sm:p-2.5 bg-emerald-50 text-emerald-500 rounded-full flex-shrink-0"><Receipt size={16} className="sm:w-[18px] sm:h-[18px]"/></div>
              <div className="min-w-0">
                <p className={`text-[9px] sm:text-[10px] uppercase font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-400'}`}>Conta</p>
                <p className={`text-xs font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-700'}`}>{myComanda.items.length} itens</p> 
              </div>
            </div>
          </div>

          <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-[1.5rem] shadow-sm border overflow-hidden`}>
            <div className={`p-3 sm:p-5 border-b ${theme === 'dark' ? 'border-slate-700 bg-slate-800/50' : 'border-slate-50 bg-slate-50/50'} flex justify-between items-center`}>
              <h3 className={`font-bold text-base sm:text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Pedidos</h3>
              <span className={`${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-600'} text-xs px-2.5 py-1 rounded-full font-bold`}>{myComanda.items.length}</span>
            </div>
            
            <div className={`divide-y ${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-50'}`}>
              {myComanda.items.length === 0 ? (
                <div className={`p-8 text-center ${theme === 'dark' ? 'text-slate-200' : 'text-slate-400'}`}>
                  <ShoppingBag className="mx-auto mb-2 opacity-20" size={32}/>
                  <p className="text-sm">Sua comanda está vazia.</p>
                </div>
              ) : (
                myComanda.items.map((item, idx) => (
                <div key={idx} className={`p-3 sm:p-5 transition relative group ${theme === 'dark' ? 'hover:bg-slate-800/60' : 'hover:bg-slate-50'}`}>
                    <div className="flex justify-between items-start mb-2 sm:mb-3 gap-2">
                      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                      <span className={`${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-600'} w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-lg text-[10px] sm:text-xs font-bold flex-shrink-0`}>{item.quantity}x</span>
                      <span className={`font-bold text-base sm:text-lg leading-none ${theme === 'dark' ? 'text-white' : 'text-slate-800'} truncate`}>{item.name}</span>
                      </div>
                    <span className={`font-bold text-sm sm:text-base ${theme === 'dark' ? 'text-white' : 'text-slate-900'} flex-shrink-0`}>{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                    
                    {item.observation && (
                    <p className={`${theme === 'dark' ? 'text-slate-200 bg-slate-700 border-slate-600' : 'text-slate-500 bg-slate-100 border-slate-200'} text-xs px-2 py-1 rounded-md inline-block mb-2 sm:mb-3 ml-8 sm:ml-10 border break-words`}>
                        📝 {item.observation}
                      </p>
                    )}

                    <div className="ml-8 sm:ml-10">
                      <ClientStatusStepper status={item.status} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const groupedProducts = useMemo(() => {
    const byCat: Record<string, Product[]> = {};
    products.forEach((prod) => {
      const cat = prod.category || 'Outros';
      if (!byCat[cat]) byCat[cat] = [];
      byCat[cat].push(prod);
    });
    return byCat;
  }, [products]);

  const renderMenuView = () => (
    <div className="px-3 sm:px-5 pb-24 sm:pb-28 pt-4 sm:pt-6 space-y-3 sm:space-y-4">
        <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'} rounded-xl sm:rounded-2xl shadow-xl border p-3 sm:p-4 flex items-start gap-2 sm:gap-3`}>
        <div className={`p-2 sm:p-3 rounded-xl sm:rounded-2xl flex-shrink-0 ${theme === 'dark' ? 'bg-orange-500/20 text-orange-300' : 'bg-orange-100 text-orange-700'}`}>
          <LayoutGrid size={18} className="sm:w-5 sm:h-5" />
        </div>
        <div className="min-w-0">
          <div className={`font-black text-base sm:text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Cardápio sempre visível</div>
          <p className={`${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} text-xs sm:text-sm`}>
            Consulte o cardápio mesmo sem login ou com a comanda fechada.
          </p>
        </div>
      </div>

      {products.length === 0 ? (
        <div className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-500'} rounded-xl sm:rounded-2xl border p-4 sm:p-6 text-center shadow`}>
          <Info className={`mx-auto mb-2 opacity-50 ${theme === 'dark' ? 'text-white' : 'text-slate-500'}`} size={24} />
          <p className={theme === 'dark' ? 'text-white' : 'text-slate-500'}>Nenhum item cadastrado no cardápio ainda.</p>
        </div>
      ) : (
        Object.entries(groupedProducts).map(([cat, items]) => (
          <div key={cat} className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'} rounded-xl sm:rounded-2xl border shadow-sm overflow-hidden`}>
            <div className={`flex items-center justify-between px-3 sm:px-4 py-2 sm:py-3 font-bold text-xs sm:text-sm ${theme === 'dark' ? 'bg-orange-500/20 text-orange-300' : 'bg-orange-50 text-orange-800'}`}>
              <span>{cat}</span>
              <span className={`text-[10px] sm:text-xs px-2 py-1 rounded-lg ${theme === 'dark' ? 'bg-slate-700/60 text-white' : 'bg-white/60'}`}>{items.length} itens</span>
            </div>
            <div className={`divide-y ${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-100'}`}>
              {items.map((item) => (
                <div key={item.id} className={`p-3 sm:p-4 flex items-center justify-between gap-2 transition ${theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'}`}>
                  <div className="min-w-0 flex-1">
                    <p className={`font-bold text-sm sm:text-base ${theme === 'dark' ? 'text-white' : 'text-slate-800'} truncate`}>{item.name}</p>
                    <p className={`${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'} text-[10px] sm:text-xs uppercase font-bold tracking-wide`}>{item.category}</p>
                  </div>
                  <span className={`font-black text-sm sm:text-base flex-shrink-0 ${theme === 'dark' ? 'text-orange-300' : 'text-orange-400'}`}>{formatCurrency(item.price)}</span>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className={`h-full ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'} flex flex-col font-sans transition-colors duration-300`}>
      <div className={`${theme === 'dark' ? 'bg-slate-900/90 backdrop-blur border-b border-slate-800' : 'bg-white/90 backdrop-blur border-b border-slate-200'} sticky top-0 z-30 px-3 sm:px-4 py-2 sm:py-3 flex items-center justify-between gap-2 sm:gap-3`}>
        <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100'} rounded-lg sm:rounded-xl p-0.5 sm:p-1 flex gap-0.5 sm:gap-1 flex-1 sm:flex-initial`}>
          <button
            onClick={() => setActiveTab('status')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-md sm:rounded-lg font-bold text-xs sm:text-sm transition flex-1 sm:flex-initial ${activeTab === 'status' ? 'bg-orange-500 text-white shadow-lg' : theme === 'dark' ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Status
          </button>
          <button
            onClick={() => setActiveTab('menu')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-md sm:rounded-lg font-bold text-xs sm:text-sm transition flex-1 sm:flex-initial ${activeTab === 'menu' ? 'bg-orange-500 text-white shadow-lg' : theme === 'dark' ? 'text-slate-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Cardápio
          </button>
        </div>
        <ThemeToggle />
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'status' ? renderStatusView() : renderMenuView()}
      </div>

      {myComanda && activeTab === 'status' && (
        <div className="fixed bottom-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-t from-slate-100 to-transparent z-30 pointer-events-none pb-safe">
          <button 
            onClick={() => {
              if (myComanda.tableNumber) {
                onSendTableAlert(myComanda.tableNumber, 'client_call');
                setRequestMessage('Chamamos o garçom. Aguarde...');
                setTimeout(() => setRequestMessage(null), 3000);
              }
            }}
            className="w-full pointer-events-auto bg-slate-900 text-white py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold shadow-2xl flex items-center justify-center gap-2 sm:gap-3 active:scale-[0.98] transition transform hover:bg-slate-800 text-sm sm:text-base"
          >
            <BellRing size={18} className="sm:w-5 sm:h-5 text-orange-400" /> 
            <span>Chamar Garçom</span>
          </button>
        </div>
      )}
    </div>
  );
}

