
import React, { useState, useMemo } from 'react';
import { Search, Bell, UserCircle, LogOut, ChevronDown, Clock, CheckCircle2, AlertCircle, Menu } from 'lucide-react';
import { store } from '../lib/store';

interface HeaderProps {
  user: {
    id: string;
    name: string;
    role: string;
    orgId: string;
  };
  orgName: string;
  onMenuToggle?: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, orgName, onMenuToggle }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  
  const notifications = useMemo(() => store.getNotifications(user.orgId), [user.orgId, showNotifications]);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkRead = (id: string) => {
    store.markNotificationAsRead(user.orgId, id);
  };

  const handleMarkAllRead = () => {
    store.markAllAsRead(user.orgId);
    setShowNotifications(false);
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 sticky top-0 z-40 shadow-sm">
      <div className="flex items-center gap-3 flex-1">
        <button 
          onClick={onMenuToggle}
          className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <Menu size={24} />
        </button>

        <div className="relative w-full max-w-[200px] sm:max-w-xl">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Cerca..."
            className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="hidden xl:flex flex-col text-right mr-4 border-r border-slate-200 pr-6">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Organizzazione</span>
          <span className="text-xs font-bold text-blue-600 leading-none truncate max-w-[120px]">{orgName}</span>
        </div>

        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`relative p-2 rounded-full transition-colors ${showNotifications ? 'bg-blue-50 text-blue-600' : 'text-slate-400 hover:text-blue-600'}`}
          >
            <Bell size={22} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 block h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white"></span>
            )}
          </button>

          {showNotifications && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)}></div>
              <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl z-40 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 max-h-[80vh]">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    Notifiche
                    {unreadCount > 0 && (
                      <span className="bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded-md text-[10px] font-bold">
                        {unreadCount} nuove
                      </span>
                    )}
                  </h3>
                  {unreadCount > 0 && (
                    <button 
                      onClick={handleMarkAllRead}
                      className="text-[10px] font-bold text-blue-600 hover:underline"
                    >
                      Segna tutto come letto
                    </button>
                  )}
                </div>
                
                <div className="overflow-y-auto max-h-[300px]">
                  {notifications.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                      {notifications.map((n) => (
                        <div 
                          key={n.id} 
                          className={`p-4 hover:bg-slate-50 transition-colors flex gap-3 ${!n.isRead ? 'bg-blue-50/30' : ''}`}
                        >
                          <div className={`p-2 rounded-lg h-fit ${!n.isRead ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}>
                            <Clock size={16} />
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start">
                              <p className={`text-xs font-bold ${!n.isRead ? 'text-slate-900' : 'text-slate-500'}`}>
                                Scadenza Imminente
                              </p>
                              {!n.isRead && (
                                <button 
                                  onClick={() => handleMarkRead(n.id)}
                                  className="text-[9px] font-bold text-blue-600"
                                >
                                  Letto
                                </button>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5 font-medium">{n.title}</p>
                            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                              <AlertCircle size={10} />
                              Entro il {new Date(n.date).toLocaleDateString('it-IT')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center">
                      <div className="inline-flex p-3 bg-slate-50 rounded-full text-slate-300 mb-3">
                        <CheckCircle2 size={32} />
                      </div>
                      <p className="text-xs font-bold text-slate-900">Tutto in ordine</p>
                      <p className="text-[10px] text-slate-400 mt-1 max-w-[160px] mx-auto">Non ci sono scadenze critiche nei prossimi 7 giorni.</p>
                    </div>
                  )}
                </div>

                <div className="p-3 bg-slate-50 border-t border-slate-200 text-center">
                  <button className="text-[10px] font-bold text-slate-500 hover:text-blue-600 transition-colors">
                    Vedi tutto lo storico
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
        
        <div className="h-8 w-px bg-slate-200 mx-1 sm:mx-2"></div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-900 leading-none mb-1">{user.name}</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider leading-none">{user.role}</p>
          </div>
          <div className="relative group">
            <button className="flex items-center gap-1 focus:outline-none bg-slate-50 p-1 pr-2 rounded-full hover:bg-slate-100 transition-colors">
              <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white border-2 border-blue-200">
                <UserCircle size={20} />
              </div>
              <ChevronDown size={14} className="text-slate-400 group-hover:text-slate-600" />
            </button>
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-2xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto transition-all transform origin-top-right py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Iscrizione</p>
                <p className="text-sm font-semibold text-slate-900 truncate">{orgName}</p>
              </div>
              <a href="#" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">Profilo Utente</a>
              <div className="h-px bg-slate-100 my-1"></div>
              <a href="#" className="flex items-center gap-2 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 font-semibold">
                <LogOut size={16} />
                <span>Disconnetti</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;