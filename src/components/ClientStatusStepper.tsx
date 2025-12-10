import { X } from 'lucide-react';

interface ClientStatusStepperProps {
  status: string;
}

export default function ClientStatusStepper({ status }: ClientStatusStepperProps) {
  // Steps: 1. Confirmado (Pending) -> 2. Preparando (Preparing) -> 3. Pronto (Ready/Delivered)
  let activeStep = 1;
  if (status === 'preparing') activeStep = 2;
  if (status === 'ready' || status === 'delivered') activeStep = 3;
  if (status === 'cancelled') activeStep = -1;

  if (activeStep === -1) {
    return (
      <div className="text-xs font-bold text-red-500 flex items-center gap-1">
        <X size={12} /> Pedido Cancelado
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 w-full max-w-xs">
      {/* Step 1 */}
      <div className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${activeStep >= 1 ? 'bg-red-500' : 'bg-slate-200'
        }`}></div>

      {/* Step 2 */}
      <div className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${activeStep >= 2 ? 'bg-orange-500' : 'bg-slate-200'
        }`}></div>

      {/* Step 3 */}
      <div className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${activeStep >= 3 ? 'bg-emerald-500' : 'bg-slate-200'
        }`}></div>

      <span className="text-[10px] font-bold uppercase ml-2 text-slate-400 w-20 text-right">
        {activeStep === 1 && 'Aguardando'}
        {activeStep === 2 && 'Preparando'}
        {activeStep === 3 && 'Entregue'}
      </span>
    </div>
  );
}

