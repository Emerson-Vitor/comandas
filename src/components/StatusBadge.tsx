interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const styles: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
    preparing: 'bg-orange-100 text-orange-700 border border-orange-200',
    ready: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    delivered: 'bg-slate-100 text-slate-400 border border-slate-200',
    cancelled: 'bg-red-50 text-red-400 border border-red-100 decoration-slice'
  };
  
  const labels: Record<string, string> = {
    pending: '⏳ Aguardando',
    preparing: '🔥 Preparando',
    ready: '✅ Pronto',
    delivered: '🍽️ Entregue',
    cancelled: '❌ Cancelado'
  };

  return (
    <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-md ${
      styles[status] || 'bg-gray-100'
    }`}>
      {labels[status] || status}
    </span>
  );
}

