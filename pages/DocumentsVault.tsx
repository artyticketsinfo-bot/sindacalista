
import React, { useState, useMemo, useEffect } from 'react';
import { Upload, File, Search, Grid, List, Download, Trash2, Eye, ShieldCheck, FilePlus, X, User, Calendar, HardDrive, Loader2 } from 'lucide-react';
import { Document, Member } from '../types';
import { store } from '../lib/store';

interface DocumentsVaultProps {
  orgId: string;
}

type SortKey = 'title' | 'uploadDate' | 'fileSize';

const DocumentsVault: React.FC<DocumentsVaultProps> = ({ orgId }) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tutti');
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [sizeFilter, setSizeFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortKey>('uploadDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  
  const [newDoc, setNewDoc] = useState({
    title: '',
    category: 'Contratto' as Document['category'],
    memberId: '',
    fileSize: '1.2 MB',
    fileType: 'pdf'
  });

  // Load tenant data asynchronously
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const data = await store.getTenantData(orgId) as { members: Member[], documents: Document[] };
        setDocuments(data.documents);
        setMembers(data.members);
      } catch (error) {
        console.error("Error loading documents:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [orgId]);

  const parseSize = (sizeStr: string) => {
    const [val, unit] = sizeStr.split(' ');
    const num = parseFloat(val);
    if (unit === 'MB') return num * 1024;
    return num;
  };

  const getMemberName = (id: string) => {
    const member = members.find(m => m.id === id);
    return member ? `${member.firstName} ${member.lastName}` : 'Generico';
  };

  const filteredAndSortedDocs = useMemo(() => {
    let result = [...documents];

    if (searchTerm) {
      result = result.filter(doc => doc.title.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    if (selectedCategory !== 'Tutti') {
      result = result.filter(doc => doc.category === selectedCategory);
    }

    if (selectedMemberId) {
      result = result.filter(doc => doc.memberId === selectedMemberId);
    }

    if (dateFilter) {
      result = result.filter(doc => doc.uploadDate === dateFilter);
    }

    if (sizeFilter) {
      result = result.filter(doc => {
        const sizeKB = parseSize(doc.fileSize);
        if (sizeFilter === 'small') return sizeKB < 1024;
        if (sizeFilter === 'medium') return sizeKB >= 1024 && sizeKB <= 10240;
        if (sizeFilter === 'large') return sizeKB > 10240;
        return true;
      });
    }

    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortBy === 'uploadDate') {
        comparison = new Date(a.uploadDate).getTime() - new Date(b.uploadDate).getTime();
      } else if (sortBy === 'fileSize') {
        comparison = parseSize(a.fileSize) - parseSize(b.fileSize);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [documents, searchTerm, selectedCategory, selectedMemberId, dateFilter, sizeFilter, sortBy, sortOrder]);

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    const doc = await store.addDocument(orgId, {
      ...newDoc,
      uploadDate: new Date().toISOString().split('T')[0],
      memberId: newDoc.memberId || 'unknown'
    });
    setDocuments(prev => [...prev, doc]);
    setIsModalOpen(false);
    setNewDoc({
      title: '',
      category: 'Contratto',
      memberId: '',
      fileSize: '1.2 MB',
      fileType: 'pdf'
    });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Sei sicuro di voler eliminare questo documento definitivamente?')) {
      await store.deleteDocument(id);
      setDocuments(prev => prev.filter(d => d.id !== id));
    }
  };

  const categories = [
    { label: 'Tutti', count: documents.length, color: 'bg-slate-500' },
    { label: 'Contratto', count: documents.filter(d => d.category === 'Contratto').length, color: 'bg-blue-500' },
    { label: 'Busta Paga', count: documents.filter(d => d.category === 'Busta Paga').length, color: 'bg-emerald-500' },
    { label: 'Ricorso', count: documents.filter(d => d.category === 'Ricorso').length, color: 'bg-amber-500' },
    { label: 'Lettera Disciplinare', count: documents.filter(d => d.category === 'Lettera Disciplinare').length, color: 'bg-rose-500' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cloud Documentale</h1>
          <p className="text-slate-500 text-sm">Archivio centralizzato e isolato per tutti i file riservati della tua sede.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-900/20 transition-all"
        >
          <Upload size={18} />
          Carica Documento
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {categories.map((cat) => (
          <div 
            key={cat.label} 
            onClick={() => setSelectedCategory(cat.label)}
            className={`bg-white p-4 rounded-xl border transition-all cursor-pointer group hover:shadow-md ${
              selectedCategory === cat.label ? 'border-blue-500 ring-1 ring-blue-500 shadow-sm' : 'border-slate-200'
            }`}
          >
            <div className={`w-8 h-1 ${cat.color} rounded-full mb-3`}></div>
            <h4 className="text-sm font-bold text-slate-900 tracking-tight">{cat.label}</h4>
            <p className="text-xs text-slate-500 mt-1">{cat.count} documenti</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col xl:flex-row xl:items-center gap-4 bg-slate-50/30">
          <div className="relative flex-1 min-w-[240px]">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Filtra file per nome..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg bg-white text-sm focus:ring-1 focus:ring-blue-500 outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                <Calendar size={12} /> Data
              </span>
              <input 
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="py-1.5 px-3 border border-slate-200 rounded-lg text-sm bg-white outline-none focus:ring-1 focus:ring-blue-500"
              />
              {dateFilter && (
                <button onClick={() => setDateFilter('')} className="p-1 text-slate-400 hover:text-rose-500 transition-colors">
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                <User size={12} /> Iscritto
              </span>
              <select 
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                className="py-1.5 px-3 border border-slate-200 rounded-lg text-sm bg-white outline-none focus:ring-1 focus:ring-blue-500 min-w-[150px]"
              >
                <option value="">Tutti i membri</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-tight flex items-center gap-1">
                <HardDrive size={12} /> Taglia
              </span>
              <select 
                value={sizeFilter}
                onChange={(e) => setSizeFilter(e.target.value)}
                className="py-1.5 px-3 border border-slate-200 rounded-lg text-sm bg-white outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Tutte</option>
                <option value="small">Piccolo ({"<"} 1MB)</option>
                <option value="medium">Medio (1-10MB)</option>
                <option value="large">Grande ({">"} 10MB)</option>
              </select>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-tight">Ordina</span>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="py-1.5 px-3 border border-slate-200 rounded-lg text-sm bg-white outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="uploadDate">Data Recente</option>
                <option value="title">Nome</option>
                <option value="fileSize">Dimensione</option>
              </select>
            </div>
            
            <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 shadow-inner">
              <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>
                <Grid size={18} />
              </button>
              <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>
                <List size={18} />
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center text-slate-400">
            <Loader2 className="animate-spin mb-4" size={32} />
            <p className="text-sm font-medium">Caricamento documenti...</p>
          </div>
        ) : filteredAndSortedDocs.length > 0 ? (
          viewMode === 'list' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Nome File</th>
                    <th className="px-6 py-4">Categoria</th>
                    <th className="px-6 py-4">Associato a</th>
                    <th className="px-6 py-4">Caricato il</th>
                    <th className="px-6 py-4">Peso</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAndSortedDocs.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <File size={20} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
                          <span className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">{doc.title}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase tracking-tight ${
                          doc.category === 'Contratto' ? 'bg-blue-50 text-blue-600' :
                          doc.category === 'Busta Paga' ? 'bg-emerald-50 text-emerald-600' :
                          doc.category === 'Ricorso' ? 'bg-amber-50 text-amber-600' :
                          doc.category === 'Lettera Disciplinare' ? 'bg-rose-50 text-rose-600' :
                          'bg-slate-100 text-slate-600'
                        }`}>
                          {doc.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs font-medium text-slate-600">
                        {getMemberName(doc.memberId)}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(doc.uploadDate).toLocaleDateString('it-IT')}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500 font-medium">{doc.fileSize}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-1.5 text-slate-400 hover:text-blue-600" title="Anteprima"><Eye size={16} /></button>
                          <button className="p-1.5 text-slate-400 hover:text-emerald-600" title="Scarica"><Download size={16} /></button>
                          <button onClick={() => handleDelete(doc.id)} className="p-1.5 text-slate-400 hover:text-rose-600" title="Elimina"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {filteredAndSortedDocs.map((doc) => (
                <div key={doc.id} className="border border-slate-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-lg transition-all group flex flex-col h-48 bg-white shadow-sm">
                  <div className="flex-1 flex items-center justify-center relative">
                    <File size={48} className={`text-slate-200 group-hover:opacity-20 transition-all ${
                      doc.category === 'Contratto' ? 'group-hover:text-blue-100' :
                      doc.category === 'Busta Paga' ? 'group-hover:text-emerald-100' :
                      doc.category === 'Ricorso' ? 'group-hover:text-amber-100' :
                      doc.category === 'Lettera Disciplinare' ? 'group-hover:text-rose-100' :
                      ''
                    }`} />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="flex gap-2">
                        <button className="p-2 bg-white rounded-full shadow-md text-blue-600 hover:scale-110 transition-transform"><Download size={18} /></button>
                        <button onClick={() => handleDelete(doc.id)} className="p-2 bg-white rounded-full shadow-md text-rose-600 hover:scale-110 transition-transform"><Trash2 size={18} /></button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 truncate">
                    <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-blue-700 transition-colors">{doc.title}</p>
                    <p className="text-[10px] text-blue-600 font-bold truncate mt-1">
                      {getMemberName(doc.memberId)}
                    </p>
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-[9px] text-slate-400 uppercase font-bold tracking-tighter">{doc.category}</p>
                      <p className="text-[9px] text-slate-300">{doc.fileSize}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="py-32 text-center">
             <div className="flex flex-col items-center">
                <div className="p-6 bg-slate-50 rounded-full mb-6 border border-slate-100 shadow-sm">
                  <FilePlus size={48} className="text-slate-200" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Nessun documento trovato</h3>
                <p className="text-slate-500 text-sm mt-1 max-w-xs mx-auto leading-relaxed">Nessun file corrisponde ai filtri selezionati.</p>
                <button onClick={() => { setSearchTerm(''); setSelectedCategory('Tutti'); setSelectedMemberId(''); setDateFilter(''); setSizeFilter(''); }} className="mt-4 text-sm font-bold text-blue-600 hover:underline">
                  Resetta filtri
                </button>
             </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Carica Documento</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddDocument} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Titolo Documento</label>
                <input required type="text" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={newDoc.title} onChange={e => setNewDoc({...newDoc, title: e.target.value})} />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Associa a Iscritto</label>
                <select 
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                  value={newDoc.memberId} 
                  onChange={e => setNewDoc({...newDoc, memberId: e.target.value})}
                >
                  <option value="">Documento Generico</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Categoria Archiviazione</label>
                <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={newDoc.category} onChange={e => setNewDoc({...newDoc, category: e.target.value as any})}>
                  <option value="Contratto">Contratto Nazionale/Locale</option>
                  <option value="Busta Paga">Busta Paga / Cedolino</option>
                  <option value="Ricorso">Ricorso / Atto Legale</option>
                  <option value="Lettera Disciplinare">Lettera Disciplinare</option>
                  <option value="Altro">Documentazione Generica</option>
                </select>
              </div>
              
              <div className="flex justify-end gap-3 mt-8">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-lg">Annulla</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-900/20">Esegui Upload</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentsVault;
