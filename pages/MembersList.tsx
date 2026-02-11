
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, MoreVertical, Download, ShieldCheck, UserPlus, X, Trash2, Edit, FileText, Loader2 } from 'lucide-react';
import { Member } from '../types';
import { store } from '../lib/store';
import { pdfGenerator } from '../lib/pdf-generator';

interface MembersListProps {
  orgId: string;
}

const MembersList: React.FC<MembersListProps> = ({ orgId }) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [newMember, setNewMember] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    fiscalCode: '',
    company: '',
    contractType: 'Metalmeccanici',
    status: 'active' as const
  });

  const org = store.getData().organizations.find(o => o.id === orgId);
  const orgName = org?.name || 'Sindacato';

  // Fetch iniziale dei dati dal "database"
  const loadMembers = async () => {
    setIsLoading(true);
    const data = await store.getTenantData(orgId);
    setMembers(data.members);
    setIsLoading(false);
  };

  useEffect(() => {
    loadMembers();
  }, [orgId]);

  const filteredMembers = useMemo(() => {
    return members.filter(m => 
      `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.company.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [members, searchTerm]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const added = await store.addMember(orgId, {
        ...newMember,
        registrationDate: new Date().toISOString()
      });
      // Aggiorniamo lo stato locale immediatamente per feedback visivo
      setMembers(prev => [...prev, added]);
      setIsModalOpen(false);
      setNewMember({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        fiscalCode: '',
        company: '',
        contractType: 'Metalmeccanici',
        status: 'active'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Sei sicuro di voler eliminare questo iscritto? I dati verranno rimossi permanentemente.')) {
      await store.deleteMember(id);
      setMembers(prev => prev.filter(m => m.id !== id));
      setActiveMenu(null);
    }
  };

  const handleExportList = () => {
    if (filteredMembers.length === 0) return;
    pdfGenerator.exportMembersList(orgName, filteredMembers);
  };

  const handleExportDetail = (member: Member) => {
    pdfGenerator.exportMemberDetail(orgName, member);
    setActiveMenu(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">Anagrafica Iscritti</h1>
          <p className="text-slate-500 text-sm">Gestisci i dati protetti degli iscritti nel tuo database dedicato.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleExportList}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 md:px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors disabled:opacity-50"
            disabled={filteredMembers.length === 0}
          >
            <Download size={18} />
            PDF
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 md:px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-900/20 transition-all"
          >
            <Plus size={18} />
            Nuovo
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative flex-1 w-full max-w-sm">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Cerca per nome o azienda..."
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100">
            <ShieldCheck size={14} />
            <span className="text-[10px] font-bold uppercase tracking-tight">Database Isolato e Persistente</span>
          </div>
        </div>

        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center text-slate-400">
            <Loader2 className="animate-spin mb-4" size={32} />
            <p className="text-sm font-medium">Caricamento anagrafica...</p>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left min-w-[700px] sm:min-w-0">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="px-4 md:px-6 py-4">Nome Iscritto</th>
                  <th className="px-4 md:px-6 py-4 hidden sm:table-cell">Azienda</th>
                  <th className="px-4 md:px-6 py-4 hidden lg:table-cell">Contratto</th>
                  <th className="px-4 md:px-6 py-4 hidden md:table-cell">Data Iscr.</th>
                  <th className="px-4 md:px-6 py-4">Stato</th>
                  <th className="px-4 md:px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs border border-blue-200 shrink-0">
                          {member.firstName[0]}{member.lastName[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{member.firstName} {member.lastName}</p>
                          <p className="text-xs text-slate-500 truncate">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-sm text-slate-600 font-medium hidden sm:table-cell">{member.company}</td>
                    <td className="px-4 md:px-6 py-4 text-sm text-slate-500 hidden lg:table-cell">{member.contractType}</td>
                    <td className="px-4 md:px-6 py-4 text-sm text-slate-500 hidden md:table-cell">{new Date(member.registrationDate).toLocaleDateString('it-IT')}</td>
                    <td className="px-4 md:px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                        member.status === 'active' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {member.status === 'active' ? 'Attivo' : 'Cessato'}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-right relative">
                      <button 
                        onClick={() => setActiveMenu(activeMenu === member.id ? null : member.id)}
                        className="text-slate-400 hover:text-slate-600 p-1"
                      >
                        <MoreVertical size={18} />
                      </button>
                      {activeMenu === member.id && (
                        <>
                          <div className="fixed inset-0 z-30" onClick={() => setActiveMenu(null)}></div>
                          <div className="absolute right-0 mt-2 w-max min-w-[180px] bg-white border border-slate-200 rounded-lg shadow-xl z-40 py-1">
                            <button 
                              onClick={() => handleExportDetail(member)}
                              className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 whitespace-nowrap"
                            >
                              <FileText size={14} className="text-blue-500 shrink-0" /> 
                              <span>Scarica scheda</span>
                            </button>
                            <button className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2 whitespace-nowrap">
                              <Edit size={14} className="shrink-0" /> 
                              <span>Modifica</span>
                            </button>
                            <div className="h-px bg-slate-100 my-1"></div>
                            <button 
                              onClick={() => handleDelete(member.id)}
                              className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2 whitespace-nowrap"
                            >
                              <Trash2 size={14} className="shrink-0" /> 
                              <span>Elimina</span>
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredMembers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center">
                        <div className="p-4 bg-slate-50 rounded-full mb-4 border border-slate-100">
                          <UserPlus size={48} className="text-slate-200" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">Nessun iscritto trovato</h3>
                        <button 
                          onClick={() => setIsModalOpen(true)}
                          className="mt-4 text-sm font-bold text-blue-600 border border-blue-100 rounded-lg px-4 py-2 hover:bg-blue-50"
                        >
                          Aggiungi primo iscritto
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-4 md:p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Registra Nuovo Iscritto</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400" disabled={isSaving}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddMember} className="p-4 md:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Nome</label>
                  <input required type="text" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newMember.firstName} onChange={e => setNewMember({...newMember, firstName: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Cognome</label>
                  <input required type="text" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newMember.lastName} onChange={e => setNewMember({...newMember, lastName: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Email Personale</label>
                  <input required type="email" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newMember.email} onChange={e => setNewMember({...newMember, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Recapito Telefonico</label>
                  <input required type="text" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newMember.phone} onChange={e => setNewMember({...newMember, phone: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Codice Fiscale</label>
                  <input required type="text" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none uppercase" value={newMember.fiscalCode} onChange={e => setNewMember({...newMember, fiscalCode: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Azienda di Impiego</label>
                  <input required type="text" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newMember.company} onChange={e => setNewMember({...newMember, company: e.target.value})} />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-lg" disabled={isSaving}>Annulla</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-900/20 flex items-center gap-2" disabled={isSaving}>
                  {isSaving ? <Loader2 size={16} className="animate-spin" /> : null}
                  Salva in Database
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MembersList;
