import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, DollarSign, ShoppingBag, X, Smartphone, CheckCircle, Percent, Ban } from 'lucide-react';
import { Comanda, Product, OrderItem } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import StatusBadge from './StatusBadge';
import { useTheme } from '../contexts/ThemeContext';
import { doc, getDoc } from 'firebase/firestore';
import { db, appId } from '../config/firebase';

interface ComandaDetailProps {
  comanda: Comanda;
  products: Product[];
  onAddItem: (comandaId: string, product: Product, qty: number, obs: string) => void;
  onCloseComanda: (
    comandaId: string, 
    paymentMethod: 'pix' | 'cash' | 'card' | 'no_payment',
    discount?: number,
    discountCode?: string,
    noPaymentReason?: string,
    noPaymentCode?: string
  ) => void;
  onBack: () => void;
  onUpdateStatus?: (comandaId: string, itemId: string, newStatus: OrderItem['status']) => void;
}

export default function ComandaDetail({ 
  comanda, 
  products, 
  onAddItem, 
  onCloseComanda, 
  onBack,
  onUpdateStatus
}: ComandaDetailProps) {
  const { theme } = useTheme();
  const [isAdding, setIsAdding] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [qty, setQty] = useState(1);
  const [obs, setObs] = useState('');
  const [paymentModal, setPaymentModal] = useState(false);
  const [showDiscount, setShowDiscount] = useState(false);
  const [showNoPayment, setShowNoPayment] = useState(false);
  const [discountValue, setDiscountValue] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [noPaymentReason, setNoPaymentReason] = useState('');
  const [noPaymentCode, setNoPaymentCode] = useState('');
  const [adminDiscountCode, setAdminDiscountCode] = useState<string | null>(null);

  useEffect(() => {
    const fetchDiscountCode = async () => {
      try {
        const configRef = doc(db, 'artifacts', appId, 'public', 'data', 'config', 'discount');
        const configDoc = await getDoc(configRef);
        if (configDoc.exists()) {
          setAdminDiscountCode(configDoc.data().code || null);
        }
      } catch (err) {
        console.error('Erro ao buscar código de desconto', err);
      }
    };
    fetchDiscountCode();
  }, []);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === selectedProduct);
    if(prod) {
      await onAddItem(comanda.id, prod, qty, obs);
      setIsAdding(false);
      setSelectedProduct('');
      setQty(1);
      setObs('');
    }
  };

  if (!comanda) {
    return (
      <div className={`flex items-center justify-center h-full w-full ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}`}>
        <p className={theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}>Comanda não encontrada</p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full w-full ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'} relative transition-colors duration-300`}>
      {/* Header Mobile Optimized */}
      <div className={`p-3 sm:p-4 border-b ${theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'} shadow-sm z-30 flex justify-between items-center sticky top-0 transition-colors duration-300 gap-2`}>
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button onClick={onBack} className={`md:hidden w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center -ml-1 sm:-ml-2 rounded-full flex-shrink-0 ${theme === 'dark' ? 'active:bg-slate-800 text-slate-300' : 'active:bg-slate-100 text-slate-600'}`}><ArrowLeft size={20} className="sm:w-6 sm:h-6"/></button>
          <div className="min-w-0">
            <div className="flex items-baseline gap-1 sm:gap-2">
                <h2 className={`text-xl sm:text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'} truncate`}>Comanda {comanda.tableNumber}</h2>
                <span className={`text-[10px] sm:text-xs ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'} font-mono flex-shrink-0`}>#{comanda.id.slice(-4)}</span>
            </div>
          </div>
        </div>
        <div className={`text-right ${theme === 'dark' ? 'bg-emerald-500/20 border-emerald-500/30' : 'bg-emerald-50 border-emerald-100'} px-2 sm:px-3 py-1 rounded-lg border flex-shrink-0`}>
          <p className={`text-[9px] sm:text-[10px] ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'} uppercase font-bold tracking-wider`}>Total</p>
          <p className={`text-base sm:text-lg font-black ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-700'}`}>{formatCurrency(comanda.total)}</p>
        </div>
      </div>

      {/* Items List */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2 sm:space-y-3 pb-24 sm:pb-32">
        {comanda.items.length === 0 ? (
          <div className={`text-center py-20 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'}`}>
            <ShoppingBag size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-lg">Nenhum pedido lançado.</p>
            <p className="text-sm">Toque em "Adicionar" abaixo.</p>
          </div>
        ) : (
          comanda.items.map((item, idx) => (
            <div key={idx} className={`${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-3 sm:p-4 rounded-lg sm:rounded-xl shadow-sm border flex justify-between items-start relative overflow-hidden transition-colors duration-300 gap-2 ${item.status === 'ready' && onUpdateStatus ? 'cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-900/20' : ''}`}>
               {/* Status Indicator Strip */}
              <div className={`absolute left-0 top-0 bottom-0 w-1 sm:w-1.5 ${
                  item.status === 'ready' ? 'bg-green-500' : 
                  item.status === 'pending' ? 'bg-yellow-400' :
                  item.status === 'preparing' ? 'bg-orange-400' : 'bg-slate-300'
                }`}></div>
              
              <div className="pl-2 sm:pl-3 flex-1 min-w-0">
                <div className="flex items-center gap-2 sm:gap-3">
                  <span className={`flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-700'} font-bold text-xs sm:text-sm flex-shrink-0`}>{item.quantity}</span>
                  <span className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-800'} text-base sm:text-lg truncate`}>{item.name}</span>
                </div>
                {item.observation && <p className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-yellow-300 bg-yellow-500/20 border-yellow-500/30' : 'text-slate-500 bg-yellow-50 border-yellow-100'} px-2 py-1 rounded-md inline-block mt-2 border break-words`}>📝 {item.observation}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusBadge status={item.status} />
                  {item.status === 'ready' && onUpdateStatus && (
                    <button
                      onClick={() => onUpdateStatus(comanda.id, item.id, 'delivered')}
                      className="px-2 sm:px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] sm:text-xs font-bold rounded-lg flex items-center gap-1 transition"
                    >
                      <CheckCircle size={12} className="sm:w-[14px] sm:h-[14px]" /> <span className="hidden sm:inline">Marcar como entregue</span><span className="sm:hidden">Entregue</span>
                    </button>
                  )}
                </div>
              </div>
              <span className={`font-bold text-sm sm:text-base ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'} mt-1 flex-shrink-0`}>{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))
        )}
      </div>

      {/* Action Bar (Fixed Bottom) */}
      <div className={`p-3 sm:p-4 border-t ${theme === 'dark' ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'} grid grid-cols-2 gap-3 sm:gap-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-30 pb-safe transition-colors duration-300`}>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-orange-600 active:bg-orange-700 text-white py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold flex items-center justify-center gap-1.5 sm:gap-2 shadow-lg shadow-orange-100 transition transform active:scale-[0.98] text-sm sm:text-base"
        >
          <Plus size={18} className="sm:w-6 sm:h-6" /> <span className="hidden sm:inline">Pedido</span><span className="sm:hidden">+</span>
        </button>
        <button 
          onClick={() => setPaymentModal(true)}
          className="bg-emerald-600 active:bg-emerald-700 text-white py-3 sm:py-4 rounded-xl sm:rounded-2xl font-bold flex items-center justify-center gap-1.5 sm:gap-2 shadow-lg shadow-emerald-100 transition transform active:scale-[0.98] text-sm sm:text-base"
        >
          <DollarSign size={18} className="sm:w-6 sm:h-6" /> Fechar
        </button>
      </div>

      {/* Add Item Modal (Bottom Sheet on Mobile) */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end md:items-center justify-center sm:p-4 backdrop-blur-sm animate-in fade-in">
          <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} w-full max-w-md rounded-t-3xl md:rounded-3xl p-4 sm:p-6 shadow-2xl animate-in slide-in-from-bottom-full duration-300 transition-colors duration-300 max-h-[90vh] overflow-y-auto pb-safe`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Novo Pedido</h3>
              <button onClick={() => setIsAdding(false)} className={`p-2 ${theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500'} rounded-full`}><X size={20}/></button>
            </div>
            <form onSubmit={handleAddItem} className="space-y-5">
              <div>
                <label className={`block text-xs font-bold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'} uppercase mb-2`}>Selecione o Produto</label>
                <select 
                  className={`w-full p-4 border-0 rounded-xl ${theme === 'dark' ? 'bg-slate-700 text-white ring-slate-600' : 'bg-slate-50 text-slate-900 ring-slate-200'} font-medium text-lg ring-1 focus:ring-2 focus:ring-orange-500 outline-none appearance-none`}
                  value={selectedProduct}
                  onChange={e => setSelectedProduct(e.target.value)}
                  required
                >
                  <option value="">Toque para selecionar...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} - {formatCurrency(p.price)}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-4">
                <div className="w-1/3">
                  <label className={`block text-xs font-bold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'} uppercase mb-2`}>Qtd</label>
                  <div className={`flex items-center ${theme === 'dark' ? 'bg-slate-700 ring-slate-600' : 'bg-slate-50 ring-slate-200'} rounded-xl ring-1`}>
                    <button type="button" onClick={() => setQty(Math.max(1, qty-1))} className={`p-3 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-400'} font-bold px-4`}>-</button>
                    <input 
                      type="number" min="1" 
                      value={qty} 
                      onChange={e => setQty(parseInt(e.target.value) || 1)}
                      className={`w-full bg-transparent text-center font-bold text-lg outline-none ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}
                    />
                    <button type="button" onClick={() => setQty(qty+1)} className={`p-3 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-400'} font-bold px-4`}>+</button>
                  </div>
                </div>
                <div className="flex-1">
                  <label className={`block text-xs font-bold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-400'} uppercase mb-2`}>Obs (Opcional)</label>
                  <input 
                    type="text" 
                    value={obs}
                    onChange={e => setObs(e.target.value)}
                    placeholder="Ex: Sem cebola"
                    className={`w-full p-4 border-0 rounded-xl ${theme === 'dark' ? 'bg-slate-700 text-white ring-slate-600' : 'bg-slate-50 ring-slate-200'} font-medium ring-1 focus:ring-2 focus:ring-orange-500 outline-none`}
                  />
                </div>
              </div>
              <button type="submit" className="w-full bg-orange-600 text-white py-4 rounded-xl font-bold text-lg shadow-xl shadow-orange-200 mt-4 active:scale-[0.98] transition">
                Adicionar Pedido
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal (Bottom Sheet on Mobile) */}
      {paymentModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end md:items-center justify-center sm:p-4 backdrop-blur-sm animate-in fade-in">
          <div className={`${theme === 'dark' ? 'bg-slate-800' : 'bg-white'} w-full max-w-md rounded-t-3xl md:rounded-3xl p-4 sm:p-6 shadow-2xl animate-in slide-in-from-bottom-full duration-300 transition-colors duration-300 pb-safe max-h-[90vh] overflow-y-auto`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className={`text-lg sm:text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Fechar Comanda {comanda.tableNumber}</h3>
              <button onClick={() => {
                setPaymentModal(false);
                setShowDiscount(false);
                setShowNoPayment(false);
                setDiscountValue('');
                setDiscountCode('');
                setNoPaymentReason('');
                setNoPaymentCode('');
              }} className={`p-2 ${theme === 'dark' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500'} rounded-full`}><X size={20}/></button>
            </div>
            
            <div className="text-center mb-6">
              <p className={`text-2xl sm:text-4xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-800'} mb-2 tracking-tight`}>
                {showDiscount && discountValue 
                  ? formatCurrency(Math.max(0, comanda.total - parseFloat(discountValue) || 0))
                  : formatCurrency(comanda.total)
                }
              </p>
              {showDiscount && discountValue && (
                <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                  Desconto: {formatCurrency(parseFloat(discountValue) || 0)}
                </p>
              )}
            </div>

            {!showNoPayment && (
              <>
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => {
                      setShowDiscount(!showDiscount);
                      if (showDiscount) {
                        setDiscountValue('');
                        setDiscountCode('');
                      }
                    }}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-bold transition ${
                      showDiscount
                        ? 'bg-orange-500 text-white'
                        : theme === 'dark'
                        ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Percent size={16} className="inline mr-1" /> Desconto
                  </button>
                  <button
                    onClick={() => {
                      setShowNoPayment(true);
                      setShowDiscount(false);
                    }}
                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-bold transition ${
                      theme === 'dark'
                        ? 'bg-red-900/30 text-red-300 hover:bg-red-900/40 border border-red-700/50'
                        : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                    }`}
                  >
                    <Ban size={16} className="inline mr-1" /> Sem Pagamento
                  </button>
                </div>

                {showDiscount && (
                  <div className="mb-4 space-y-3 p-4 rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
                    <div>
                      <label className={`block text-xs font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'} mb-2`}>Valor do Desconto (R$)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max={comanda.total}
                        value={discountValue}
                        onChange={(e) => setDiscountValue(e.target.value)}
                        placeholder="0.00"
                        className={`w-full p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-white text-slate-900'} border-0 ring-1 ${theme === 'dark' ? 'ring-slate-600' : 'ring-slate-200'} focus:ring-2 focus:ring-orange-500 outline-none`}
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'} mb-2`}>Código do Admin</label>
                      <input
                        type="text"
                        value={discountCode}
                        onChange={(e) => setDiscountCode(e.target.value)}
                        placeholder="Digite o código"
                        className={`w-full p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-white text-slate-900'} border-0 ring-1 ${theme === 'dark' ? 'ring-slate-600' : 'ring-slate-200'} focus:ring-2 focus:ring-orange-500 outline-none`}
                      />
                    </div>
                  </div>
                )}

                <p className={`text-xs font-bold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'} uppercase mb-3 tracking-widest`}>Forma de Pagamento</p>
                <div className="grid gap-2 sm:gap-3 mb-4">
                  <button 
                    onClick={() => {
                      if (showDiscount && discountValue && discountCode) {
                        if (discountCode === adminDiscountCode) {
                          onCloseComanda(comanda.id, 'pix', parseFloat(discountValue), discountCode);
                        } else {
                          alert('Código de desconto inválido!');
                          return;
                        }
                      } else {
                        onCloseComanda(comanda.id, 'pix');
                      }
                      setPaymentModal(false);
                      onBack();
                    }} 
                    className={`p-3 sm:p-4 border-2 rounded-xl font-bold transition flex items-center justify-center gap-2 ${
                      theme === 'dark'
                        ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                        : 'border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    <Smartphone size={18} className="sm:w-5 sm:h-5"/> PIX
                  </button>
                  <button 
                    onClick={() => {
                      if (showDiscount && discountValue && discountCode) {
                        if (discountCode === adminDiscountCode) {
                          onCloseComanda(comanda.id, 'card', parseFloat(discountValue), discountCode);
                        } else {
                          alert('Código de desconto inválido!');
                          return;
                        }
                      } else {
                        onCloseComanda(comanda.id, 'card');
                      }
                      setPaymentModal(false);
                      onBack();
                    }} 
                    className={`p-3 sm:p-4 border-2 rounded-xl font-bold transition flex items-center justify-center gap-2 ${
                      theme === 'dark'
                        ? 'border-blue-500/40 bg-blue-500/20 text-blue-300 hover:bg-blue-500/30'
                        : 'border-blue-100 bg-blue-50 text-blue-700 hover:bg-blue-100'
                    }`}
                  >
                    <DollarSign size={18} className="sm:w-5 sm:h-5"/> Cartão
                  </button>
                  <button 
                    onClick={() => {
                      if (showDiscount && discountValue && discountCode) {
                        if (discountCode === adminDiscountCode) {
                          onCloseComanda(comanda.id, 'cash', parseFloat(discountValue), discountCode);
                        } else {
                          alert('Código de desconto inválido!');
                          return;
                        }
                      } else {
                        onCloseComanda(comanda.id, 'cash');
                      }
                      setPaymentModal(false);
                      onBack();
                    }} 
                    className={`p-3 sm:p-4 border-2 rounded-xl font-bold transition ${
                      theme === 'dark'
                        ? 'border-slate-600 bg-slate-700 text-slate-300 hover:bg-slate-600'
                        : 'border-slate-100 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Dinheiro
                  </button>
                </div>
              </>
            )}

            {showNoPayment && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                  <p className={`text-sm font-bold mb-3 ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>
                    ⚠️ Encerrar comanda sem pagamento requer autorização do admin
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className={`block text-xs font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'} mb-2`}>Motivo</label>
                      <textarea
                        value={noPaymentReason}
                        onChange={(e) => setNoPaymentReason(e.target.value)}
                        placeholder="Descreva o motivo..."
                        rows={3}
                        className={`w-full p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-white text-slate-900'} border-0 ring-1 ${theme === 'dark' ? 'ring-slate-600' : 'ring-slate-200'} focus:ring-2 focus:ring-red-500 outline-none resize-none`}
                        required
                      />
                    </div>
                    <div>
                      <label className={`block text-xs font-bold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'} mb-2`}>Código do Admin</label>
                      <input
                        type="text"
                        value={noPaymentCode}
                        onChange={(e) => setNoPaymentCode(e.target.value)}
                        placeholder="Digite o código"
                        className={`w-full p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-white text-slate-900'} border-0 ring-1 ${theme === 'dark' ? 'ring-slate-600' : 'ring-slate-200'} focus:ring-2 focus:ring-red-500 outline-none`}
                        required
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setShowNoPayment(false);
                      setNoPaymentReason('');
                      setNoPaymentCode('');
                    }}
                    className={`px-4 py-2 rounded-lg font-bold text-sm transition ${
                      theme === 'dark'
                        ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Voltar
                  </button>
                  <button
                    onClick={() => {
                      if (!noPaymentReason || !noPaymentCode) {
                        alert('Preencha o motivo e o código!');
                        return;
                      }
                      if (noPaymentCode === adminDiscountCode) {
                        onCloseComanda(comanda.id, 'no_payment', 0, undefined, noPaymentReason, noPaymentCode);
                        setPaymentModal(false);
                        onBack();
                      } else {
                        alert('Código do admin inválido!');
                      }
                    }}
                    className="px-4 py-2 rounded-lg font-bold text-sm bg-red-600 hover:bg-red-700 text-white transition"
                  >
                    Confirmar
                  </button>
                </div>
              </div>
            )}

            {!showNoPayment && (
              <button 
                onClick={() => {
                  setPaymentModal(false);
                  setShowDiscount(false);
                  setDiscountValue('');
                  setDiscountCode('');
                }} 
                className={`w-full mt-4 ${theme === 'dark' ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-400 hover:bg-slate-50'} font-medium py-2 px-4 rounded-full transition`}
              >
                Cancelar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

