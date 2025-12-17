import { useMemo } from 'react';
import { ChefHat, UtensilsCrossed } from 'lucide-react';
import { Comanda, OrderItem } from '../types';
import StatusBadge from '../components/StatusBadge';
import { useTheme } from '../contexts/ThemeContext';

interface KitchenViewProps {
  comandas: Comanda[];
  onUpdateStatus: (comandaId: string, itemId: string, newStatus: OrderItem['status']) => void;
}

export default function KitchenView({ comandas, onUpdateStatus }: KitchenViewProps) {
  const { theme } = useTheme();
  const activeItems = useMemo(() => {
    let items: Array<OrderItem & { tableNumber: string; comandaId: string }> = [];
    comandas.filter((c) => c.status === 'open').forEach((comanda) => {
      comanda.items.forEach((item) => {
        if (item.status !== 'delivered' && item.status !== 'cancelled') {
          items.push({ ...item, tableNumber: comanda.tableNumber, comandaId: comanda.id });
        }
      });
    });
    return items.sort((a, b) => {
      const statusOrder: Record<string, number> = { 'pending': 0, 'preparing': 1, 'ready': 2 };
      if (statusOrder[a.status] !== statusOrder[b.status]) {
        return statusOrder[a.status] - statusOrder[b.status];
      }
      return a.timestamp > b.timestamp ? 1 : -1;
    });
  }, [comandas]);

  return (
    <div className={`h-full ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-50'} flex flex-col transition-colors duration-300`}>
      <header className={`flex justify-between items-center p-4 ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-gradient-to-r from-red-600 to-red-700 border-red-800'} border-b sticky top-0 z-10 shadow-xl`}>
        <div>
          <h1 className={`text-xl md:text-2xl font-bold flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-white'}`}>
            <ChefHat className="text-orange-400"/> KDS Cozinha
          </h1>
        </div>
        <div className="text-right">
          <span className="text-3xl font-bold text-orange-400 leading-none">
            {activeItems.filter((i) => i.status === 'pending').length}
          </span>
          <span className={`text-[10px] block ${theme === 'dark' ? 'text-slate-400' : 'text-orange-100'} uppercase font-bold tracking-wider`}>Pendentes</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {activeItems.length === 0 && (
            <div className={`col-span-full flex flex-col items-center justify-center h-64 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-500'}`}>
              <UtensilsCrossed size={48} className={`mb-4 opacity-20 ${theme === 'dark' ? 'text-white' : 'text-slate-500'}`} />
              <h2 className={`text-xl font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-500'}`}>Sem pedidos pendentes</h2>
            </div>
          )}
          
          {activeItems.map((item) => (
            <div 
              key={item.id} 
              className={`
                relative overflow-hidden rounded-xl sm:rounded-2xl p-4 sm:p-5 border-l-4 sm:border-l-8 shadow-lg transition transform active:scale-[0.98] cursor-pointer
                ${item.status === 'pending' 
                  ? theme === 'dark' ? 'bg-slate-800 border-yellow-400' : 'bg-white border-yellow-400'
                  : item.status === 'preparing'
                  ? theme === 'dark' ? 'bg-slate-800 border-orange-500' : 'bg-orange-50 border-orange-500'
                  : theme === 'dark' ? 'bg-slate-800 border-emerald-500' : 'bg-emerald-50 border-emerald-500'
                }
              `}
              onClick={() => {
                if (item.status === 'pending') onUpdateStatus(item.comandaId, item.id, 'preparing');
                if (item.status === 'preparing') onUpdateStatus(item.comandaId, item.id, 'ready');
                if (item.status === 'ready') onUpdateStatus(item.comandaId, item.id, 'delivered');
              }}
            >
              <div className="flex justify-between items-start mb-2 sm:mb-3 gap-2">
                <span className={`${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-slate-900 text-white'} px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-bold uppercase shadow-sm`}>
                  Mesa {item.tableNumber}
                </span>
                <span className={`text-[10px] sm:text-xs font-mono font-bold px-2 py-1 rounded ${theme === 'dark' ? 'text-slate-300 bg-slate-700/50' : 'text-slate-500 bg-black/5'}`}>
                   {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
              
              <h3 className={`text-xl sm:text-2xl font-black leading-tight mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>
                {item.quantity}x {item.name}
              </h3>
              
              {item.observation && (
                <div className={`p-2 rounded-lg text-xs sm:text-sm font-bold border mt-2 flex items-start gap-2 ${
                  theme === 'dark' 
                    ? 'bg-red-900/30 text-red-300 border-red-700/50' 
                    : 'bg-red-50 text-red-600 border-red-100'
                }`}>
                  <span>⚠️</span> {item.observation}
                </div>
              )}

              <div className={`mt-3 sm:mt-4 pt-3 sm:pt-4 border-t flex justify-between items-center ${theme === 'dark' ? 'border-slate-700' : 'border-black/5'}`}>
                <StatusBadge status={item.status} />
                <div className={`text-[10px] sm:text-xs font-bold uppercase tracking-wide ${theme === 'dark' ? 'text-slate-300' : 'text-slate-400'}`}>Toque para mover &rarr;</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

