import React, { useState, useMemo } from 'react';
import { Plus, X, UtensilsCrossed, Clock, ChefHat, ChevronRight, BellRing, AlertTriangle } from 'lucide-react';
import { Product, Comanda, TableAlert } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import ComandaDetail from '../components/ComandaDetail';
import { useTheme } from '../contexts/ThemeContext';

interface WaiterViewProps {
  products: Product[];
  comandas: Comanda[];
  onCreateComanda: (tableNumber: string) => void;
  onAddItem: (comandaId: string, product: Product, qty: number, obs: string) => void;
  onCloseComanda: (
    comandaId: string, 
    paymentMethod: 'pix' | 'cash' | 'card' | 'no_payment',
    discount?: number,
    discountCode?: string,
    noPaymentReason?: string,
    noPaymentCode?: string
  ) => void;
  tableAlerts: TableAlert[];
  onResolveAlert: (alertId: string) => void;
  onUpdateStatus?: (comandaId: string, itemId: string, newStatus: 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled') => void;
}

export default function WaiterView({ 
  products, 
  comandas, 
  onCreateComanda, 
  onAddItem, 
  onCloseComanda,
  tableAlerts,
  onResolveAlert,
  onUpdateStatus
}: WaiterViewProps) {
  const { theme } = useTheme();
  const [selectedComandaId, setSelectedComandaId] = useState<string | null>(null);
  const [newTableNum, setNewTableNum] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const pendingAlert = useMemo(() => tableAlerts.find((a) => a.status === 'pending'), [tableAlerts]);

  // Selected comanda derived state
  const selectedComanda = useMemo(() => 
    comandas.find((c) => c.id === selectedComandaId), 
  [comandas, selectedComandaId]);

  const openComandas = comandas.filter((c) => c.status === 'open');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if(newTableNum) {
      onCreateComanda(newTableNum);
      setNewTableNum('');
      setIsCreating(false);
    }
  };

  return (
    <div className={`h-full w-full flex flex-col md:flex-row overflow-hidden ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-900'} transition-colors duration-300 relative`}>

      {pendingAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md alert-border-glow">
          <div className={`${theme === 'dark' ? 'bg-slate-900 text-white border-orange-500/60' : 'bg-white text-slate-900 border-orange-400'} w-full max-w-lg p-4 sm:p-6 rounded-3xl border-4 shadow-2xl alert-shake mx-4`}>
            <div className="flex items-start gap-3">
              <div className={`p-2 sm:p-3 rounded-2xl ${theme === 'dark' ? 'bg-orange-500/20 text-orange-300' : 'bg-orange-100 text-orange-700'}`}>
                <AlertTriangle size={20} className="sm:w-6 sm:h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase text-orange-500 mb-1">
                  {pendingAlert.reason === 'client_call' ? 'Chamada do cliente' : 'Solicitação do cliente'}
                </p>
                <h2 className={`text-xl sm:text-2xl font-black mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Mesa {pendingAlert.tableNumber}</h2>
                <p className={`${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} text-xs sm:text-sm`}>
                  {pendingAlert.reason === 'client_call' 
                    ? 'O cliente da mesa está chamando o garçom. Atenda a solicitação.'
                    : 'A mesa acessou o link com a comanda fechada e solicitou reabertura. Abra ou crie a comanda para atender.'}
                </p>
              </div>
            </div>

            <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              <button
                onClick={() => {
                  setIsCreating(true);
                  setNewTableNum(pendingAlert.tableNumber);
                  onResolveAlert(pendingAlert.id);
                }}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 sm:py-3 rounded-xl shadow-lg flex items-center justify-center gap-2 transition text-sm sm:text-base"
              >
                <BellRing size={16} className="sm:w-[18px] sm:h-[18px]"/> <span>Abrir mesa {pendingAlert.tableNumber}</span>
              </button>
              <button
                onClick={() => onResolveAlert(pendingAlert.id)}
                className={`${theme === 'dark' ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'} font-bold py-2.5 sm:py-3 rounded-xl transition text-sm sm:text-base`}
              >
                Fechar alerta
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* LEFT PANEL: Table List */}
      <div className={`w-full md:w-1/3 lg:w-1/4 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'} border-r flex flex-col h-full transition-transform duration-300 ${
        selectedComandaId ? 'hidden md:flex' : 'flex'
      }`}>
        <div className={`p-4 sm:p-6 border-b ${theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'} sticky top-0 z-20 transition-colors duration-300`}>
          <div className="mb-4 sm:mb-6">
            <div className="text-orange-400 font-bold text-[10px] uppercase tracking-widest mb-1 flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div> Garçom
            </div>
            <h1 className={`text-xl sm:text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'} mb-2`}>Mesas</h1>
            <div className="flex items-center gap-2">
              <span className={`bg-orange-500/20 text-orange-400 px-2 sm:px-3 py-1 rounded-lg text-xs font-bold border border-orange-500/30 ${theme === 'dark' ? 'border-orange-500/40' : ''}`}>
                {openComandas.length} Abertas
              </span>
            </div>
          </div>
          
          {isCreating ? (
            <form onSubmit={handleCreate} className="flex gap-2">
              <input 
                autoFocus
                type="number" 
                placeholder="Nº Mesa" 
                className={`flex-1 ${theme === 'dark' ? 'bg-slate-800 text-white ring-slate-700' : 'bg-slate-100 text-slate-900 ring-slate-300'} border-0 rounded-xl px-4 py-3 text-lg font-bold outline-none ring-1 focus:ring-2 focus:ring-orange-500`}
                value={newTableNum}
                onChange={e => setNewTableNum(e.target.value)}
              />
              <button type="submit" className="bg-orange-600 text-white px-4 rounded-xl font-bold shadow-lg shadow-orange-900/50">OK</button>
              <button type="button" onClick={() => setIsCreating(false)} className={`w-10 flex items-center justify-center ${theme === 'dark' ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-200 text-slate-600 hover:text-slate-900'} rounded-xl`}><X/></button>
            </form>
          ) : (
            <button 
              onClick={() => setIsCreating(true)}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-orange-900/50 transition transform active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Plus size={20} /> Nova Comanda
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 sm:space-y-3 pb-20 sm:pb-24 md:pb-4">
          {openComandas.length === 0 && (
            <div className={`flex flex-col items-center justify-center h-64 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <UtensilsCrossed size={24} className={`opacity-30 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'}`}/>
              </div>
              <p className={theme === 'dark' ? 'text-slate-300' : 'text-slate-400'}>Nenhuma mesa aberta</p>
            </div>
          )}
          {openComandas.map((c) => (
            <div 
              key={c.id} 
              onClick={() => setSelectedComandaId(c.id)}
              className={`p-3 sm:p-5 rounded-xl sm:rounded-2xl cursor-pointer transition relative group border-l-4 sm:border-l-8 shadow-xl ${
                selectedComandaId === c.id 
                  ? 'bg-orange-500/20 border-orange-500' 
                  : theme === 'dark' 
                    ? 'bg-slate-800 border-slate-700 hover:border-orange-500/50 hover:bg-slate-800/80'
                    : 'bg-white border-slate-300 hover:border-orange-500/50 hover:bg-orange-50/30'
              }`}
            >
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0 flex-1">
                  <span className={`text-[9px] sm:text-[10px] font-bold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} uppercase tracking-wider`}>Mesa</span>
                  <h3 className={`text-3xl sm:text-4xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'} -mt-1`}>{c.tableNumber}</h3>
                </div>
                <div className="text-right flex-shrink-0">
                  <ChevronRight className={`ml-auto ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} mb-1 hidden sm:block`} size={16}/>
                  <span className="block font-bold text-emerald-400 bg-emerald-500/20 px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm border border-emerald-500/30 whitespace-nowrap">{formatCurrency(c.total)}</span>
                </div>
              </div>
              <div className={`mt-3 sm:mt-4 flex items-center gap-2 text-[10px] sm:text-xs font-medium ${theme === 'dark' ? 'text-slate-400 border-slate-700' : 'text-slate-500 border-slate-200'} border-t pt-2 sm:pt-3`}>
                <Clock size={10} className="sm:w-3 sm:h-3" /> <span>{c.items.length} itens</span>
                {c.items.some((i) => i.status === 'ready') && (
                   <span className="ml-auto flex items-center gap-1 text-orange-400 animate-pulse font-bold text-[10px] sm:text-xs"><ChefHat size={10} className="sm:w-3 sm:h-3"/> Prontos!</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT PANEL: Detail */}
      {selectedComanda ? (
        <div className={`w-full md:flex-1 flex flex-col h-full ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}`}>
          <ComandaDetail 
            comanda={selectedComanda} 
            products={products} 
            onAddItem={onAddItem} 
            onCloseComanda={onCloseComanda}
            onBack={() => setSelectedComandaId(null)}
            onUpdateStatus={onUpdateStatus}
          />
        </div>
      ) : (
        <div className={`hidden md:flex flex-1 flex-col items-center justify-center ${theme === 'dark' ? 'text-slate-300 bg-slate-900' : 'text-slate-400 bg-slate-50'} transition-colors duration-300`}>
          <div className={`w-20 h-20 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'} rounded-full shadow-xl flex items-center justify-center mb-4 border`}>
             <UtensilsCrossed size={32} className={`opacity-30 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`} />
          </div>
          <p className={`font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>Selecione uma mesa ao lado</p>
        </div>
      )}
    </div>
  );
}

