
import React, { useState, useEffect, useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  X, 
  Clock, 
  MapPin, 
  User, 
  AlertTriangle, 
  CheckCircle2, 
  Calendar as CalendarIcon, 
  Trash2, 
  Loader2,
  MoreVertical
} from 'lucide-react';
import { CalendarEvent, CasePriority, EventStatus, Member, LegalCase } from '../types';
import { store } from '../lib/store';

interface CalendarViewProps {
  orgId: string;
}

const CalendarView: React.FC<CalendarViewProps> = ({ orgId }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [cases, setCases] = useState<LegalCase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedDayEvents, setSelectedDayEvents] = useState<CalendarEvent[] | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    type: 'Appuntamento' as CalendarEvent['type'],
    priority: CasePriority.MEDIUM,
    status: EventStatus.SCHEDULED,
    memberId: '',
    caseId: ''
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await store.getTenantData(orgId);
      setEvents(data.events);
      setMembers(data.members);
      setCases(data.cases);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [orgId]);

  const monthData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // Day of week of first day (0=Sun, 1=Mon, ..., 6=Sat)
    // Adjusting for Monday start
    let startOffset = firstDay.getDay() - 1;
    if (startOffset === -1) startOffset = 6;

    const days = [];
    // Prev month padding
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      days.push({ day: prevMonthLastDay - i, currentMonth: false, date: new Date(year, month - 1, prevMonthLastDay - i) });
    }
    // Current month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({ day: i, currentMonth: true, date: new Date(year, month, i) });
    }
    // Next month padding
    const totalSlots = 42;
    const nextPadding = totalSlots - days.length;
    for (let i = 1; i <= nextPadding; i++) {
      days.push({ day: i, currentMonth: false, date: new Date(year, month + 1, i) });
    }

    return days;
  }, [currentDate]);

  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  const handleToday = () => setCurrentDate(new Date());

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return events.filter(e => e.date === dateStr);
  };

  const handleDayClick = (date: Date) => {
    const dayEvents = getEventsForDate(date);
    if (dayEvents.length > 0) {
      setSelectedDayEvents(dayEvents);
    } else {
      setNewEvent(prev => ({ ...prev, date: date.toISOString().split('T')[0] }));
      setIsAddModalOpen(true);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const added = await store.addEvent(orgId, newEvent);
      setEvents(prev => [...prev, added]);
      setIsAddModalOpen(false);
      setNewEvent({
        title: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        time: '09:00',
        type: 'Appuntamento',
        priority: CasePriority.MEDIUM,
        status: EventStatus.SCHEDULED,
        memberId: '',
        caseId: ''
      });
    } finally {
      setIsSaving(false);
    }
  };

  const updateStatus = async (id: string, status: EventStatus) => {
    await store.updateEventStatus(id, status);
    setEvents(prev => prev.map(e => e.id === id ? { ...e, status } : e));
    if (selectedDayEvents) {
      setSelectedDayEvents(prev => prev ? prev.map(e => e.id === id ? { ...e, status } : e) : null);
    }
  };

  const deleteEvent = async (id: string) => {
    if (confirm('Eliminare definitivamente questo evento?')) {
      await store.deleteEvent(id);
      setEvents(prev => prev.filter(e => e.id !== id));
      if (selectedDayEvents) {
        setSelectedDayEvents(prev => prev ? prev.filter(e => e.id !== id) : null);
      }
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Udienza': return 'bg-rose-500';
      case 'Riunione': return 'bg-blue-500';
      case 'Scadenza': return 'bg-amber-500';
      default: return 'bg-emerald-500';
    }
  };

  const getPriorityIcon = (priority: CasePriority) => {
    switch (priority) {
      case CasePriority.URGENT: return <AlertTriangle size={14} className="text-rose-500" />;
      case CasePriority.HIGH: return <AlertTriangle size={14} className="text-orange-500" />;
      default: return null;
    }
  };

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Agenda Gestionale</h1>
          <p className="text-slate-500 text-sm">Pianificazione udienze e appuntamenti sede.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <button onClick={handlePrevMonth} className="p-2.5 hover:bg-slate-50 border-r border-slate-200"><ChevronLeft size={18} /></button>
            <button onClick={handleToday} className="px-5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">Oggi</button>
            <button onClick={handleNextMonth} className="p-2.5 hover:bg-slate-50 border-l border-slate-200"><ChevronRight size={18} /></button>
          </div>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-900/20 transition-all"
          >
            <Plus size={18} />
            Nuovo Evento
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-0">
        <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 capitalize">
              <CalendarIcon size={20} className="text-blue-600" />
              {currentDate.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Udienze</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Riunioni</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/30">
            {['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].map(d => (
              <div key={d} className="py-2.5 text-center text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">{d}</div>
            ))}
          </div>

          <div className="flex-1 grid grid-cols-7 divide-x divide-y divide-slate-100 overflow-y-auto">
            {monthData.map((slot, idx) => {
              const dayEvents = getEventsForDate(slot.date);
              const isToday = new Date().toDateString() === slot.date.toDateString();
              
              return (
                <div 
                  key={idx} 
                  onClick={() => handleDayClick(slot.date)}
                  className={`min-h-[100px] p-2 transition-all cursor-pointer group flex flex-col gap-1 ${
                    slot.currentMonth ? 'bg-white' : 'bg-slate-50/50 text-slate-300'
                  } hover:bg-blue-50/30`}
                >
                  <div className="flex justify-between items-start">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      isToday ? 'bg-blue-600 text-white shadow-md' : slot.currentMonth ? 'text-slate-900' : 'text-slate-300'
                    }`}>
                      {slot.day}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1 rounded">
                        {dayEvents.length}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 overflow-hidden">
                    {dayEvents.slice(0, 3).map(e => (
                      <div 
                        key={e.id} 
                        className={`${getTypeColor(e.type)} text-[9px] text-white font-bold px-1.5 py-0.5 rounded shadow-sm truncate flex items-center gap-1 ${
                          e.status === EventStatus.COMPLETED ? 'opacity-50 line-through' : ''
                        }`}
                      >
                        {e.status === EventStatus.COMPLETED && <CheckCircle2 size={10} />}
                        {e.time} {e.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="text-[9px] text-slate-400 font-bold pl-1">
                        + {dayEvents.length - 3} altri
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="w-full lg:w-80 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Clock size={16} className="text-amber-500" />
              Prossimi Appuntamenti
            </h3>
            <div className="space-y-4">
              {events
                .filter(e => new Date(e.date) >= new Date() && e.status !== EventStatus.COMPLETED)
                .sort((a, b) => a.date.localeCompare(b.date))
                .slice(0, 5)
                .map(e => (
                  <div key={e.id} className="group cursor-pointer">
                    <div className="flex gap-3">
                      <div className={`w-1 shrink-0 rounded-full ${getTypeColor(e.type)}`}></div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">{e.title}</p>
                        <p className="text-[10px] text-slate-500 font-medium flex items-center gap-1 mt-1">
                          <CalendarIcon size={10} />
                          {new Date(e.date).toLocaleDateString('it-IT')} ore {e.time}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              {events.length === 0 && (
                <p className="text-xs text-slate-400 italic text-center py-4">Nessun evento futuro.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedDayEvents && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-900">
                Eventi del {new Date(selectedDayEvents[0].date).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}
              </h3>
              <button onClick={() => setSelectedDayEvents(null)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {selectedDayEvents.map(e => (
                <div key={e.id} className={`p-4 rounded-xl border flex gap-4 transition-all ${
                  e.status === EventStatus.COMPLETED ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-slate-200'
                }`}>
                  <div className={`w-12 h-12 rounded-xl ${getTypeColor(e.type)} flex flex-col items-center justify-center text-white shrink-0 shadow-sm`}>
                    <span className="text-[10px] font-bold opacity-80 uppercase leading-none">{e.type.substring(0, 3)}</span>
                    <span className="text-sm font-black leading-tight">{e.time.split(':')[0]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h4 className={`font-bold text-slate-900 ${e.status === EventStatus.COMPLETED ? 'line-through' : ''}`}>{e.title}</h4>
                      <div className="flex gap-2">
                        {getPriorityIcon(e.priority)}
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                          e.status === EventStatus.COMPLETED ? 'bg-emerald-100 text-emerald-700' :
                          e.status === EventStatus.CANCELLED ? 'bg-rose-100 text-rose-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {e.status}
                        </span>
                      </div>
                    </div>
                    {e.description && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{e.description}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {e.status !== EventStatus.COMPLETED && (
                        <button 
                          onClick={() => updateStatus(e.id, EventStatus.COMPLETED)}
                          className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-[10px] font-bold hover:bg-emerald-100"
                        >
                          <CheckCircle2 size={12} /> Segna Completato
                        </button>
                      )}
                      {e.status === EventStatus.SCHEDULED && (
                        <button 
                          onClick={() => updateStatus(e.id, EventStatus.CANCELLED)}
                          className="flex items-center gap-1.5 px-3 py-1 bg-rose-50 text-rose-700 rounded-lg text-[10px] font-bold hover:bg-rose-100"
                        >
                          <X size={12} /> Annulla
                        </button>
                      )}
                      <button 
                        onClick={() => deleteEvent(e.id)}
                        className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold hover:bg-slate-200 ml-auto"
                      >
                        <Trash2 size={12} /> Elimina
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => {
                  setNewEvent(prev => ({ ...prev, date: selectedDayEvents[0].date }));
                  setSelectedDayEvents(null);
                  setIsAddModalOpen(true);
                }}
                className="text-sm font-bold text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg"
              >
                + Aggiungi altro impegno
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Nuovo Impegno a Calendario</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400" disabled={isSaving}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddEvent} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Titolo Evento</label>
                <input required type="text" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Data</label>
                  <input required type="date" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Ora</label>
                  <input required type="time" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newEvent.time} onChange={e => setNewEvent({...newEvent, time: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Tipo</label>
                  <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newEvent.type} onChange={e => setNewEvent({...newEvent, type: e.target.value as any})}>
                    <option value="Appuntamento">Appuntamento</option>
                    <option value="Udienza">Udienza</option>
                    <option value="Riunione">Riunione</option>
                    <option value="Scadenza">Scadenza</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Priorità</label>
                  <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newEvent.priority} onChange={e => setNewEvent({...newEvent, priority: e.target.value as any})}>
                    <option value={CasePriority.URGENT}>Urgente</option>
                    <option value={CasePriority.HIGH}>Alta</option>
                    <option value={CasePriority.MEDIUM}>Media</option>
                    <option value={CasePriority.LOW}>Bassa</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Associa Iscritto (Opzionale)</label>
                  <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newEvent.memberId} onChange={e => setNewEvent({...newEvent, memberId: e.target.value})}>
                    <option value="">Nessuno</option>
                    {members.map(m => <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Associa Pratica (Opzionale)</label>
                  <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={newEvent.caseId} onChange={e => setNewEvent({...newEvent, caseId: e.target.value})}>
                    <option value="">Nessuna</option>
                    {cases.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-tight">Note / Luogo</label>
                <textarea rows={3} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm resize-none focus:ring-2 focus:ring-blue-500 outline-none" value={newEvent.description} onChange={e => setNewEvent({...newEvent, description: e.target.value})} placeholder="Dettagli aggiuntivi o indirizzo..." />
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-lg" disabled={isSaving}>Annulla</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg shadow-blue-900/20 flex items-center gap-2" disabled={isSaving}>
                  {isSaving && <Loader2 size={16} className="animate-spin" />}
                  Salva Appuntamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;
