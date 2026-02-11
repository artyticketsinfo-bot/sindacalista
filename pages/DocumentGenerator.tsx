
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Sparkles, FileDown, Loader2, RefreshCcw, User, ClipboardList, ShieldCheck } from 'lucide-react';
import { store } from '../lib/store';
import { pdfGenerator } from '../lib/pdf-generator';
import { Member } from '../types';

interface DocumentGeneratorProps {
  orgId: string;
}

const DocumentGenerator: React.FC<DocumentGeneratorProps> = ({ orgId }) => {
  const [prompt, setPrompt] = useState('');
  const [generatedDoc, setGeneratedDoc] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [template, setTemplate] = useState('conciliazione');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const org = store.getData().organizations.find(o => o.id === orgId);
  const orgName = org?.name || 'Sindacato';

  useEffect(() => {
    const loadMembers = async () => {
      setIsLoadingData(true);
      try {
        const data = await store.getTenantData(orgId);
        setMembers(data.members || []);
      } catch (error) {
        console.error("Errore caricamento membri:", error);
      } finally {
        setIsLoadingData(false);
      }
    };
    loadMembers();
  }, [orgId]);

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    
    // Inizializzazione sicura all'interno della funzione per evitare ReferenceError: process at top level
    const apiKey = (typeof process !== 'undefined' && process.env?.API_KEY) || '';
    const ai = new GoogleGenAI({ apiKey });
    
    const selectedMember = members.find(m => m.id === selectedMemberId);
    const contextStr = selectedMember 
      ? `Dati Iscritto: Nome ${selectedMember.firstName} ${selectedMember.lastName}, Azienda ${selectedMember.company}, Codice Fiscale ${selectedMember.fiscalCode}.`
      : 'Dati Iscritto non forniti.';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Genera un documento sindacale professionale in lingua italiana.
        Tipo di documento: ${template}
        ${contextStr}
        Dettagli specifici del caso: ${prompt}
        
        Assicurati che il linguaggio sia formale, legale e pronto per essere firmato. Usa i dati dell'iscritto se forniti, altrimenti usa placeholder chiari.
        Formatta con Markdown professionale ma restituisci un testo fluido per la generazione di un documento ufficiale.`,
      });
      setGeneratedDoc(response.text || 'Errore nella generazione.');
    } catch (error) {
      console.error(error);
      setGeneratedDoc('Si è verificato un errore durante la generazione del documento. Verifica la configurazione della chiave API.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!generatedDoc) return;
    const title = template.charAt(0).toUpperCase() + template.slice(1).replace(/_/g, ' ');
    pdfGenerator.downloadGeneratedDoc(orgName, generatedDoc, title);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Generatore AI Documenti</h1>
          <p className="text-slate-500 text-sm">Crea bozze legali personalizzate basate sui dati reali del tuo database isolato.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full border border-blue-100 shadow-sm">
          <ShieldCheck size={14} />
          <span className="text-[10px] font-bold uppercase tracking-tight">Accesso Riservato Sede</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-[600px]">
        {/* Editor Side */}
        <div className="flex flex-col gap-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex-1 flex flex-col">
            <h3 className="text-sm font-bold text-slate-800 mb-6 uppercase tracking-wider flex items-center gap-2">
              <ClipboardList size={18} className="text-blue-600" />
              Configurazione Documento
            </h3>
            
            <div className="space-y-6 flex-1">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-tight">Seleziona Iscritto (Opzionale)</label>
                <div className="relative">
                  <select 
                    className="w-full p-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none appearance-none transition-all disabled:opacity-50"
                    value={selectedMemberId}
                    onChange={(e) => setSelectedMemberId(e.target.value)}
                    disabled={isLoadingData}
                  >
                    <option value="">{isLoadingData ? 'Caricamento membri...' : '-- Nessun iscritto selezionato --'}</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.firstName} {m.lastName} ({m.company})</option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <User size={16} />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-tight">Tipo di Documento</label>
                <select 
                  className="w-full p-3 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                >
                  <option value="conciliazione">Verbale di Conciliazione</option>
                  <option value="licenziamento">Impugnazione Licenziamento</option>
                  <option value="disciplinare">Controdeduzioni Disciplinari</option>
                  <option value="sollecito">Sollecito Pagamento Stipendi</option>
                  <option value="trasferimento">Opposizione a Trasferimento</option>
                </select>
              </div>

              <div className="flex-1 flex flex-col min-h-0">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-tight">Note sul Caso / Dettagli Extra</label>
                <textarea
                  className="flex-1 w-full p-4 border border-slate-200 rounded-xl text-sm bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none resize-none leading-relaxed transition-all"
                  placeholder="Inserisci dettagli specifici del caso (es. date, importi, motivazioni)..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt || isLoadingData}
              className="mt-8 w-full flex items-center justify-center gap-2 py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50 shadow-lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Elaborazione in corso...
                </>
              ) : (
                <>
                  <Sparkles size={20} className="text-amber-400" />
                  Genera Documento con AI
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preview Side */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col relative">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Anteprima Legale</h3>
            <div className="flex gap-2">
              {generatedDoc && (
                <button 
                  onClick={() => setGeneratedDoc('')}
                  className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                  title="Resetta"
                >
                  <RefreshCcw size={16} />
                </button>
              )}
              <button 
                disabled={!generatedDoc}
                onClick={handleDownloadPDF}
                className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 disabled:opacity-50 shadow-sm transition-all"
              >
                <FileDown size={14} />
                Scarica PDF Reale
              </button>
            </div>
          </div>

          <div className="flex-1 p-10 overflow-y-auto font-serif text-slate-800 bg-white selection:bg-blue-100">
            {generatedDoc ? (
              <div className="prose prose-blue max-w-none whitespace-pre-wrap leading-loose text-[15px]">
                {generatedDoc}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300">
                <div className="p-6 bg-slate-50 rounded-full mb-4 border border-slate-100">
                  <ClipboardList size={64} className="opacity-20" />
                </div>
                <p className="text-center px-12 text-sm font-medium text-slate-400 max-w-sm leading-relaxed">
                  Compila i campi a sinistra per generare una bozza professionale basata sulle normative vigenti e sui dati dell'iscritto.
                </p>
              </div>
            )}
          </div>
          
          {isGenerating && (
            <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] flex items-center justify-center z-10">
              <div className="bg-white p-6 rounded-2xl shadow-2xl border border-slate-100 flex flex-col items-center gap-4 animate-in zoom-in duration-300">
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-400 blur-xl opacity-20 animate-pulse"></div>
                  <Loader2 className="animate-spin text-blue-600 relative" size={40} />
                </div>
                <div className="text-center">
                  <span className="text-sm font-bold text-slate-700 block">L'AI sta redigendo l'atto...</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Conformità sindacale garantita</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentGenerator;
