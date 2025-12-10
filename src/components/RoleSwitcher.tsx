import { LayoutDashboard, Users, ChefHat, Smartphone } from 'lucide-react';
import { Role } from '../types';

interface RoleSwitcherProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
}

export default function RoleSwitcher({ currentRole, onRoleChange }: RoleSwitcherProps) {
  return (
    <div className="bg-slate-900 text-white p-2 safe-area-top shadow-md z-50">
      <div className="flex justify-between items-center overflow-x-auto no-scrollbar gap-2 px-1">
        <button 
          onClick={() => onRoleChange('admin')}
          className={`flex-shrink-0 px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium transition ${
            currentRole === 'admin' 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          <LayoutDashboard size={16} /> Admin
        </button>
        <button 
          onClick={() => onRoleChange('waiter')}
          className={`flex-shrink-0 px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium transition ${
            currentRole === 'waiter' 
              ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/50' 
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          <Users size={16} /> Volante
        </button>
        <button 
          onClick={() => onRoleChange('kitchen')}
          className={`flex-shrink-0 px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium transition ${
            currentRole === 'kitchen' 
              ? 'bg-red-600 text-white shadow-lg shadow-red-900/50' 
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          <ChefHat size={16} /> Cozinha
        </button>
        <button 
          onClick={() => onRoleChange('client')}
          className={`flex-shrink-0 px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium transition ${
            currentRole === 'client' 
              ? 'bg-green-600 text-white shadow-lg shadow-green-900/50' 
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          <Smartphone size={16} /> Cliente
        </button>
      </div>
    </div>
  );
}

