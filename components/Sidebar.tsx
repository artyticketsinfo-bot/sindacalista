
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Files, 
  Calendar, 
  FileText, 
  Settings,
  ShieldCheck,
  Building,
  X
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  role: UserRole;
  orgName: string;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ role, orgName, isOpen, onClose }) => {
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Iscritti', icon: Users, path: '/members' },
    { name: 'Pratiche', icon: Briefcase, path: '/cases' },
    { name: 'Documenti', icon: Files, path: '/documents' },
    { name: 'Calendario', icon: Calendar, path: '/calendar' },
    { name: 'Generatore AI', icon: FileText, path: '/generator' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <aside className={`
        fixed inset-y-0 left-0 w-64 bg-slate-900 text-white flex flex-col z-50 transition-transform duration-300 lg:static lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-slate-800 flex flex-col gap-4 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-blue-500 w-8 h-8" />
              <span className="text-xl font-bold tracking-tight">Gestione Sindacale</span>
            </div>
            <button 
              onClick={onClose}
              className="lg:hidden p-1 text-slate-400 hover:text-white"
            >
              <X size={24} />
            </button>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-lg border border-white/10">
            <Building size={16} className="text-slate-400" />
            <span className="text-xs font-semibold text-slate-300 truncate" title={orgName}>{orgName}</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => onClose?.()}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive(item.path)
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-800">
          <div className="text-xs text-slate-500 uppercase font-semibold mb-3">Pannello Controllo</div>
          <Link
            to="/settings"
            onClick={() => onClose?.()}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive('/settings')
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Settings size={20} />
            <span className="font-medium">Impostazioni</span>
          </Link>
          <div className="mt-8 px-4 py-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <p className="text-[10px] text-slate-500 uppercase font-bold">Ambiente Isolato</p>
            <p className="text-sm font-semibold text-blue-400">Enterprise Edition</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;