
import React, { useState } from 'react';
import { Shield, Trash2, Database, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { store } from '../lib/store';

interface SettingsProps {
  orgId: string;
}

const Settings: React.FC<SettingsProps> = ({ orgId }) => {
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const handleReset = () => {
    store.resetTenant(orgId);
  };

  const handleFullWipe = () => {
    store.resetSystem();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Impostazioni Sistema</h1>
        <p className="text-slate-500">Gestisci la sicurezza e i dati del tuo ambiente sindacale.</p>
      </div>

      <div className="grid gap-6">
        {/* Environment Info */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="text-blue-600" size={24} />
            <h3 className="text-lg font-bold text-slate-900">Stato Ambiente</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm mb-1">
                <CheckCircle2 size={16} />
                Database Isolato Attivo
              </div>
              <p className="text-xs text-emerald-600 opacity-80">I dati sono crittografati e separati dagli altri tenant.</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm mb-1">
                <Database size={16} />
                Regione: EU-South-1 (Milano)
              </div>
              <p className="text-xs text-blue-600 opacity-80">Conformità GDPR e sovranità dei dati garantita.</p>
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="text-rose-500" size={24} />
            <h3 className="text-lg font-bold text-slate-900">Zona Pericolosa</h3>
          </div>
          <p className="text-slate-500 text-sm mb-6">Azioni irreversibili sui dati dell'organizzazione.</p>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-rose-100 rounded-lg bg-rose-50/30">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Svuota Database Organizzazione</h4>
                <p className="text-xs text-slate-500">Elimina tutti gli iscritti, pratiche e documenti per questa istanza.</p>
              </div>
              {!showConfirmReset ? (
                <button 
                  onClick={() => setShowConfirmReset(true)}
                  className="px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700 transition-colors flex items-center gap-2"
                >
                  <Trash2 size={14} />
                  Reset Dati
                </button>
              ) : (
                <div className="flex gap-2">
                  <button 
                    onClick={() => setShowConfirmReset(false)}
                    className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-300 transition-colors"
                  >
                    Annulla
                  </button>
                  <button 
                    onClick={handleReset}
                    className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold animate-pulse"
                  >
                    Conferma Reset
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg bg-slate-50">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Disinstalla Piattaforma</h4>
                <p className="text-xs text-slate-500">Elimina l'intera istanza, inclusa l'organizzazione e le impostazioni di sistema.</p>
              </div>
              <button 
                onClick={handleFullWipe}
                className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200 transition-colors"
              >
                Reset Totale Sistema
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
