
import React, { useMemo, useState, useEffect } from 'react';
import { 
  Users, 
  Briefcase, 
  FileCheck, 
  AlertCircle,
  ArrowRight,
  ClipboardList,
  Plus,
  Loader2
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { store } from '../lib/store';
import { Link } from 'react-router-dom';
import { Member, Document, LegalCase } from '../types';

interface DashboardProps {
  orgId: string;
}

const StatCard = ({ title, value, icon: Icon, color, link }: any) => (
  <Link 
    to={link || '#'} 
    className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all group relative overflow-hidden"
  >
    <div className="flex justify-between items-start relative z-10">
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider group-hover:text-blue-600 transition-colors truncate">{title}</p>
        <h3 className="text-2xl md:text-3xl font-bold mt-2 text-slate-900">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${color} bg-opacity-10 group-hover:scale-110 transition-transform shrink-0 ml-2`}>
        <Icon className={`${color.replace('bg-', 'text-')}`} size={24} />
      </div>
    </div>
    <div className="mt-4 flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-tight group-hover:text-blue-500 transition-colors">
      <span>Visualizza</span>
      <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
    </div>
    <div className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full ${color} opacity-0 group-hover:opacity-[0.03] transition-opacity`}></div>
  </Link>
);

const Dashboard: React.FC<DashboardProps> = ({ orgId }) => {
  const [tenantData, setTenantData] = useState<{ members: Member[], documents: Document[], cases: LegalCase[] } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Utilizziamo uno stato separato per attivare il grafico solo dopo che il layout è stabile
  const [isReadyForChart, setIsReadyForChart] = useState(false);

  const notifications = useMemo(() => store.getNotifications(orgId), [orgId]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const data = await store.getTenantData(orgId);
        setTenantData(data);
        // Ritardiamo leggermente l'attivazione del grafico per evitare errori di misura del DOM
        setTimeout(() => setIsReadyForChart(true), 50);
      } catch (error) {
        console.error("Errore caricamento dati dashboard:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [orgId]);

  const openCasesCount = useMemo(() => {
    if (!tenantData) return 0;
    return tenantData.cases.filter(c => c.status === 'Aperta').length;
  }, [tenantData]);

  const criticalDeadlinesCount = notifications.length;

  const isEmpty = !tenantData || tenantData.members.length === 0;

  const chartData = useMemo(() => {
    if (!tenantData) return [];
    const count = tenantData.members.length;
    return [
      { name: 'Gen', value: count === 0 ? 0 : Math.max(0, count - 10) },
      { name: 'Feb', value: count === 0 ? 0 : Math.max(0, count - 8) },
      { name: 'Mar', value: count === 0 ? 0 : Math.max(0, count - 5) },
      { name: 'Apr', value: count === 0 ? 0 : Math.max(0, count - 2) },
      { name: 'Mag', value: count },
      { name: 'Giu', value: 0 },
    ];
  }, [tenantData]);

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-slate-400">
        <Loader2 className="animate-spin mb-4" size={32} />
        <p className="text-sm font-medium">Sincronizzazione dashboard...</p>
      </div>
    );
  }

  if (!tenantData) return null;

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">Dashboard Direzionale</h1>
          <p className="text-slate-500 text-sm">Analisi in tempo reale della tua istanza isolata.</p>
        </div>
        <div className="md:block">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200 w-fit">
            Sincronizzazione Cloud Attiva
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard 
          title="Iscritti Totali" 
          value={tenantData.members.length} 
          icon={Users} 
          color="bg-blue-600" 
          link="/members"
        />
        <StatCard 
          title="Pratiche Aperte" 
          value={openCasesCount} 
          icon={Briefcase} 
          color="bg-amber-500" 
          link="/cases?status=Aperta"
        />
        <StatCard 
          title="Documenti Sede" 
          value={tenantData.documents.length} 
          icon={FileCheck} 
          color="bg-emerald-600" 
          link="/documents"
        />
        <StatCard 
          title="Scadenze Critiche" 
          value={criticalDeadlinesCount} 
          icon={AlertCircle} 
          color="bg-rose-600" 
          link="/cases?filter=critical"
        />
      </div>

      {isEmpty && (
        <div className="bg-blue-600 rounded-2xl md:rounded-3xl p-6 md:p-10 text-white relative overflow-hidden shadow-xl shadow-blue-900/30 group">
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 md:gap-10">
            <div className="bg-white/15 p-6 md:p-8 rounded-2xl md:rounded-3xl backdrop-blur-xl border border-white/20 shadow-inner">
              <ClipboardList size={40} className="md:size-[56px] text-blue-50" />
            </div>
            <div className="text-center md:text-left flex-1">
              <h2 className="text-2xl md:text-3xl font-extrabold mb-3 tracking-tight">Benvenuto nello spazio sicuro</h2>
              <p className="text-blue-100 opacity-90 text-sm md:text-lg max-w-2xl leading-relaxed">
                Inizia aggiungendo il primo iscritto o caricando i contratti nazionali per sbloccare le funzionalità di reportistica.
              </p>
              <div className="mt-6 md:mt-8 flex flex-wrap justify-center md:justify-start gap-4">
                <Link to="/members" className="px-6 md:px-8 py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-blue-50 transition-all flex items-center gap-2 text-sm shadow-lg">
                  <Plus size={18} />
                  Nuovo Iscritto
                </Link>
                <Link to="/documents" className="px-6 md:px-8 py-3 bg-blue-500 text-white border border-blue-400 rounded-xl font-bold hover:bg-blue-400 transition-all text-sm">
                  Importa Documenti
                </Link>
              </div>
            </div>
          </div>
          <div className="absolute -top-24 -right-24 w-60 h-60 md:w-80 md:h-80 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 bg-white p-4 md:p-8 rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
          <div className="flex justify-between items-center mb-6 md:mb-8">
            <h3 className="text-lg font-bold text-slate-900">Trend Mensile</h3>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50 px-2 md:px-3 py-1 rounded-lg border border-slate-100">
              Analisi Istanza
            </div>
          </div>
          <div className="h-[240px] md:h-[320px] w-full min-w-0 min-h-0">
            {isReadyForChart && chartData.length > 0 && (
              <ResponsiveContainer width="100%" height="100%" minHeight={240}>
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 600}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 600}} />
                  <Tooltip 
                    cursor={{fill: '#f1f5f9'}} 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.08)'}}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={30}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 4 ? '#2563eb' : '#cbd5e1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6 md:mb-8">
            <h3 className="text-lg font-bold text-slate-900">Agenda Scadenze</h3>
            <div className="h-2 w-2 rounded-full bg-rose-500 animate-pulse"></div>
          </div>
          <div className="flex-1 space-y-3 md:space-y-4">
            {notifications.length > 0 ? (
              notifications.slice(0, 5).map((notif) => (
                <div key={notif.id} className="flex gap-3 items-center p-2 md:p-3 rounded-xl border border-slate-50 bg-slate-50/30 hover:bg-slate-50 transition-colors">
                  <div className="h-9 w-9 md:h-10 md:w-10 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-xs shrink-0">
                    {new Date(notif.date).getDate()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs md:text-sm font-bold text-slate-900 truncate">{notif.title}</p>
                    <p className="text-[9px] md:text-[10px] text-slate-400 font-bold uppercase tracking-tight">{new Date(notif.date).toLocaleDateString('it-IT')}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-10 text-slate-400 italic text-sm text-center">
                <Briefcase size={32} className="opacity-20 mb-3" />
                <p className="max-w-[160px] leading-relaxed">Nessuna scadenza critica.</p>
              </div>
            )}
          </div>
          <Link to="/calendar" className="mt-6 md:mt-8 text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center justify-center gap-2 group">
            Vedi Calendario Completo
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
