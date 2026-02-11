
import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, Building2, Loader2 } from 'lucide-react';

interface OnboardingProps {
  onComplete: (orgName: string) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [orgName, setOrgName] = useState('');
  const [isInitializing, setIsInitializing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim()) return;

    setIsInitializing(true);
    // Simulate tenant environment creation
    setTimeout(() => {
      onComplete(orgName);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-blue-100 rounded-2xl text-blue-600 mb-4">
            <ShieldCheck size={48} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Benvenuto su Gestione Sindacale</h1>
          <p className="text-slate-500 mt-2">Configura la tua istanza isolata per iniziare.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Nome del Sindacato / Organizzazione
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Building2 size={18} />
              </span>
              <input
                type="text"
                required
                placeholder="es. UIL Veneto, CISL Lombardia..."
                className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
              />
            </div>
            <p className="mt-2 text-xs text-slate-400 italic">
              Verrà creato un database dedicato e isolato per questa organizzazione.
            </p>
          </div>

          <button
            type="submit"
            disabled={isInitializing || !orgName.trim()}
            className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all disabled:opacity-50"
          >
            {isInitializing ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                Crea Ambiente Sicuro
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-6 opacity-40 grayscale">
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">GDPR Compliant</span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Isolated Storage</span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">SaaS Multi-tenant</span>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;