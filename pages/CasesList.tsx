
import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Briefcase, MoreHorizontal, Clock, AlertCircle, Plus, BriefcaseBusiness, X, FileText, Download, Edit, Search, Filter, Loader2 } from 'lucide-react';
import { LegalCase, CaseStatus, CasePriority } from '../types';
import { store } from '../lib/store';
import { pdfGenerator } from '../lib/pdf-generator';

interface CasesListProps {
  orgId: string;
}

const CasesList: React.FC<CasesListProps> = ({ orgId }) => {
  const [searchParams] = useSearchParams();
  const initialStatus = searchParams.get('status');
  const initialFilter = searchParams.get('filter');

  const [cases, setCases] = useState<LegalCase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [newCase, setNewCase] = useState({
    title: '',
    type: 'Lavoro',
    status: CaseStatus.OPEN,
    priority: CasePriority.MEDIUM,
    deadline: '',
    description: '',
    memberId: ''
  });

  const [members, setMembers] = useState<any[]>([]);

  const org = store.getData().organizations.find(o => o.id === orgId);
  const orgName = org?.name || 'Sindacato';
  
  const loadData = async () => {
    setIsLoading(true);
    const data = await store.getTenantData(orgId);
    setCases(data.cases);
    setMembers(data.members);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [orgId]);

  const filteredCases = useMemo(() => {
    let result = [...cases];

    if (initialStatus) {
      result = result.filter(c => c.status === initialStatus);
    }

    if (initialFilter === 'critical') {
      const now = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(now.getDate() + 7);
      result = result.filter(c => {
        if (!c.deadline) return false;
        const d = new Date(c.deadline);
        return d >= now && d <= nextWeek;
      });
    }

    if (searchTerm) {
      result = result.filter(c => 
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return result;
  }, [cases, initialStatus, initialFilter, searchTerm]);

  const handleAddCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCase.memberId) {
      alert("Seleziona un iscritto associato alla pratica.");
      return;
    }
    setIsSaving(true);
    try {
      const added = await store.addCase(orgId, newCase as any);
      setCases(prev => [...prev, added]);
      setIsModalOpen(false);
      setNewCase({
        title: '',
        type: 'Lavoro',
        status: CaseStatus.OPEN,
        priority: CasePriority.MEDIUM,
        deadline: '',
        description: '',
        memberId: ''
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportPDF = (legalCase: LegalCase) => {
    const member = members.find(m => m.id === legalCase.memberId);
    const memberName = member ? `${member.firstName} ${member.lastName}` : 'N/D';
    pdfGenerator.exportCaseDetail(orgName, legalCase, memberName);
    setActiveMenu(null);
  };

  const getStatusStyle = (status: CaseStatus) => {
    switch (status) {
      case CaseStatus.OPEN: return 'bg-blue-100 text-blue-700';
      case CaseStatus.IN_PROGRESS: return 'bg-amber-100 text-amber-700';
      case CaseStatus.PENDING: return 'bg-slate-100 text-slate-600';
      case CaseStatus.CLOSED: return 'bg-emerald-100 text-emerald-700';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const getPriorityStyle = (priority: CasePriority) => {
    switch (priority) {
      case CasePriority.URGENT: return 'text-rose-600 bg-rose-50 border-rose-100';
      case CasePriority.HIGH: return 'text-orange-600 bg-orange-50 border-orange-100';
      case CasePriority.MEDIUM: return 'text-blue-600 bg-blue-50 border-blue-100';
      case CasePriority.LOW: return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">Registro Pratiche</h1>
          <p className="text-slate-500 text-sm">Monitoraggio centralizzato di ricorsi, vertenze e conciliazioni.</p>
        </div>
        <div className="flex gap-2">
           <div className="relative flex-1 md:flex-none">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search size={16} />
              </span>
              <input
                type="text"
                placeholder="Cerca pratica..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-2 border border-slate-200 rounded-lg bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-64"
              />
            </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-900/20 transition-all text-sm"
          >
            <Plus size={18} />
            Nuova
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center text-slate-400">
          <Loader2 className="animate-spin mb-4" size={32} />
          <p className="text-sm font-medium">Sincronizzazione archivio pratiche...</p>
        </div>
      ) : (
        <>
          {(initialStatus || initialFilter) && (
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-100 rounded-xl text-blue-700 text-xs font-bold w-fit animate-in slide-in-from-left duration-300">
              <Filter size={14} />
              Filtro attivo: {initialStatus || (initialFilter === 'critical' ? 'Scadenze Critiche' : '')}
              <button onClick={() => window.history.replaceState({}, '', window.location.pathname)} className="ml-2 hover:text-blue-900 underline">Reset</button>
            </div>
          )}

          {filteredCases.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {filteredCases.map((legalCase) => (
                <div key={legalCase.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col group/card">
                  <div className="p-6 flex-1">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex gap-3">
                        <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100 shrink-0">
                          <Briefcase size={20} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-900 leading-tight truncate">{legalCase.title}</h3>
                          <p className="text-xs text-slate-500 mt-1 truncate">{legalCase.type} • ID: #{legalCase.id.substring(0, 4).toUpperCase()}</p>
                        </div>
                      </div>
                      <div className="relative shrink-0">
                        <button 
                          onClick={() => setActiveMenu(activeMenu === legalCase.id ? null : legalCase.id)}
                          className="text-slate-400 hover:text-slate-600 p-1"
                        >
                          <MoreHorizontal size={20} />
                        </button>
                        {activeMenu === legalCase.id && (
                          <>
                            <div className="fixed inset-0 z-30" onClick={() => setActiveMenu(null)}></div>
                            <div className="absolute right-0 top-8 w-48 bg-white border border-slate-200 rounded-lg shadow-xl z-40 py-1">
                              <button 
                                onClick={() => handleExportPDF(legalCase)}
                                className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                              >
                                <Download size={14} className="text-blue-500" /> Scarica Report PDF
                              </button>
                              <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                                <Edit size={14} /> Modifica Stato
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2 mb-6 h-10">{legalCase.description || 'Nessun dettaglio aggiuntivo archiviato.'}</p>
                    <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-4">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-slate-400" />
                        <div className="text-xs">
                          <p className="text-slate-400 font-medium tracking-tight">Prossima Scadenza</p>
                          <p className="text-slate-900 font-semibold">{legalCase.deadline ? new Date(legalCase.deadline).toLocaleDateString('it-IT') : 'Da definire'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <AlertCircle size={14} className="text-slate-400" />
                        <div className="text-xs">
                          <p className="text-slate-400 font-medium tracking-tight">Priorità</p>
                          <span className={`inline-block border rounded px-1.5 py-0.5 font-bold uppercase text-[9px] ${getPriorityStyle(legalCase.priority)}`}>
                            {legalCase.priority}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-slate-50 flex items-center justify-between border-t border-slate-100">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase ${getStatusStyle(legalCase.status)}`}>
                      {legalCase.status}
                    </span>
                    <button 
                      onClick={() => handleExportPDF(legalCase)}
                      className="text-blue-600 text-xs font-bold hover:underline flex items-center gap-1"
                    >
                      <FileText size={12} />
                      Report PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 border-dashed p-12 text-center shadow-sm">
              <div className="flex flex-col items-center">
                <div className="p-4 bg-slate-50 rounded-full mb-4 border border-slate-100">
                  <BriefcaseBusiness size={48} className="text-slate-200" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Nessuna pratica in archivio</h3>
                <p className="text-slate-500 text-sm mt-1 max-w-xs mx-auto leading-relaxed">Inizia ad aggiungere i fascicoli per tracciare le vertenze dei tuoi iscritti.</p>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-md transition-all"
                >
                  Nuova Pratica
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Apertura Fascicolo</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400" disabled={isSaving}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddCase} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Titolo Pratica</label>
                <input required type="text" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={newCase.title} onChange={e => setNewCase({...newCase, title: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Soggetto Iscritto</label>
                  <select required className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newCase.memberId} onChange={e => setNewCase({...newCase, memberId: e.target.value})}>
                    <option value="">Seleziona nominativo...</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Settore / Categoria</label>
                  <input required type="text" placeholder="es. Lavoro, Previdenza" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newCase.type} onChange={e => setNewCase({...newCase, type: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Grado Priorità</label>
                  <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newCase.priority} onChange={e => setNewCase({...newCase, priority: e.target.value as any})}>
                    <option value={CasePriority.URGENT}>Urgente</option>
                    <option value={CasePriority.HIGH}>Alta</option>
                    <option value={CasePriority.MEDIUM}>Media</option>
                    <option value={CasePriority.LOW}>Bassa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Scadenza Prossima Azione</label>
                  <input required type="date" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newCase.deadline} onChange={e => setNewCase({...newCase, deadline: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Note legali e descrittive</label>
                <textarea rows={3} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm resize-none focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={newCase.description} onChange={e => setNewCase({...newCase, description: e.target.value})} />
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-lg" disabled={isSaving}>Annulla</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-900/20 flex items-center gap-2" disabled={isSaving}>
                  {isSaving && <Loader2 size={16} className="animate-spin" />}
                  Salva Pratica
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CasesList;
