
import { Member, Document, LegalCase, Organization, User, UserRole, CalendarEvent, EventStatus } from '../types';

/**
 * Gestione Sindacale - Multi-Tenant Data Store
 * Implementazione basata su localStorage con pattern asincrono per futura integrazione Supabase/PostgreSQL.
 */

const STORAGE_KEY = 'gestione_sindacale_v1_storage';
const READ_NOTIFS_KEY = 'gestione_sindacale_v1_read_notifs';

interface StoreData {
  organizations: Organization[];
  users: User[];
  members: Member[];
  documents: Document[];
  cases: LegalCase[];
  events: CalendarEvent[];
}

const getInitialData = (): StoreData => {
  const defaultData: StoreData = {
    organizations: [],
    users: [],
    members: [],
    documents: [],
    cases: [],
    events: []
  };

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultData;
    
    const parsed = JSON.parse(stored);
    if (!parsed || typeof parsed !== 'object') return defaultData;

    return {
      organizations: Array.isArray(parsed.organizations) ? parsed.organizations : [],
      users: Array.isArray(parsed.users) ? parsed.users : [],
      members: Array.isArray(parsed.members) ? parsed.members : [],
      documents: Array.isArray(parsed.documents) ? parsed.documents : [],
      cases: Array.isArray(parsed.cases) ? parsed.cases : [],
      events: Array.isArray(parsed.events) ? parsed.events : []
    };
  } catch (e) {
    console.error("Errore critico nel caricamento del database locale, ripristino default.");
    return defaultData;
  }
};

export const store = {
  save: (data: StoreData) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("Impossibile salvare i dati nel localStorage:", e);
    }
  },

  getData: (): StoreData => getInitialData(),

  // Organizzazioni
  createOrganization: (name: string): Organization => {
    const data = getInitialData();
    const newOrg: Organization = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      createdAt: new Date().toISOString()
    };
    data.organizations.push(newOrg);
    store.save(data);
    return newOrg;
  },

  // Recupero Dati Filtrati per Tenant (Sede)
  getTenantData: async (orgId: string) => {
    return new Promise<{ 
      members: Member[], 
      documents: Document[], 
      cases: LegalCase[],
      events: CalendarEvent[] 
    }>((resolve) => {
      setTimeout(() => {
        const data = getInitialData();
        resolve({
          members: data.members.filter(m => m.orgId === orgId),
          documents: data.documents.filter(d => d.orgId === orgId),
          cases: data.cases.filter(c => c.orgId === orgId),
          events: data.events.filter(e => e.orgId === orgId)
        });
      }, 100);
    });
  },

  // Calendario
  addEvent: async (orgId: string, event: Omit<CalendarEvent, 'id' | 'orgId'>) => {
    return new Promise<CalendarEvent>((resolve) => {
      setTimeout(() => {
        const data = getInitialData();
        const newEvent: CalendarEvent = {
          ...event,
          id: Math.random().toString(36).substr(2, 9),
          orgId
        };
        data.events.push(newEvent);
        store.save(data);
        resolve(newEvent);
      }, 100);
    });
  },

  updateEventStatus: async (id: string, status: EventStatus) => {
    const data = getInitialData();
    data.events = data.events.map(e => e.id === id ? { ...e, status } : e);
    store.save(data);
  },

  deleteEvent: async (id: string) => {
    const data = getInitialData();
    data.events = data.events.filter(e => e.id !== id);
    store.save(data);
  },

  // Notifiche (integrate con le scadenze delle pratiche)
  getNotifications: (orgId: string) => {
    const data = getInitialData();
    const cases = data.cases.filter(c => c.orgId === orgId && c.deadline);
    const now = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(now.getDate() + 7);

    const upcoming = cases.filter(c => {
      if (!c.deadline) return false;
      const d = new Date(c.deadline);
      return d >= now && d <= nextWeek;
    });

    try {
      const readNotifs = JSON.parse(localStorage.getItem(READ_NOTIFS_KEY) || '{}');
      const tenantRead = readNotifs[orgId] || [];

      return upcoming.map(c => ({
        id: c.id,
        title: c.title,
        date: c.deadline,
        isRead: tenantRead.includes(c.id)
      }));
    } catch (e) {
      return [];
    }
  },

  markNotificationAsRead: (orgId: string, id: string) => {
    try {
      const readNotifs = JSON.parse(localStorage.getItem(READ_NOTIFS_KEY) || '{}');
      if (!readNotifs[orgId]) readNotifs[orgId] = [];
      if (!readNotifs[orgId].includes(id)) {
        readNotifs[orgId].push(id);
      }
      localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(readNotifs));
    } catch (e) {}
  },

  markAllAsRead: (orgId: string) => {
    try {
      const notifs = store.getNotifications(orgId);
      const readNotifs = JSON.parse(localStorage.getItem(READ_NOTIFS_KEY) || '{}');
      readNotifs[orgId] = notifs.map(n => n.id);
      localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(readNotifs));
    } catch (e) {}
  },

  // Iscritti
  addMember: async (orgId: string, member: Omit<Member, 'id' | 'orgId'>) => {
    return new Promise<Member>((resolve) => {
      setTimeout(() => {
        const data = getInitialData();
        const newMember: Member = {
          ...member,
          id: Math.random().toString(36).substr(2, 9),
          orgId
        };
        data.members.push(newMember);
        store.save(data);
        resolve(newMember);
      }, 100);
    });
  },

  deleteMember: async (id: string) => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const data = getInitialData();
        data.members = data.members.filter(m => m.id !== id);
        store.save(data);
        resolve();
      }, 100);
    });
  },

  // Documenti
  addDocument: async (orgId: string, doc: Omit<Document, 'id' | 'orgId'>) => {
    return new Promise<Document>((resolve) => {
      setTimeout(() => {
        const data = getInitialData();
        const newDoc: Document = {
          ...doc,
          id: Math.random().toString(36).substr(2, 9),
          orgId
        };
        data.documents.push(newDoc);
        store.save(data);
        resolve(newDoc);
      }, 100);
    });
  },

  deleteDocument: async (id: string) => {
    const data = getInitialData();
    data.documents = data.documents.filter(d => d.id !== id);
    store.save(data);
  },

  // Pratiche
  addCase: async (orgId: string, legalCase: Omit<LegalCase, 'id' | 'orgId'>) => {
    return new Promise<LegalCase>((resolve) => {
      setTimeout(() => {
        const data = getInitialData();
        const newCase: LegalCase = {
          ...legalCase,
          id: Math.random().toString(36).substr(2, 9),
          orgId
        };
        data.cases.push(newCase);
        store.save(data);
        resolve(newCase);
      }, 100);
    });
  },

  deleteCase: async (id: string) => {
    const data = getInitialData();
    data.cases = data.cases.filter(c => c.id !== id);
    store.save(data);
  },

  resetTenant: (orgId: string) => {
    const data = getInitialData();
    data.members = data.members.filter(m => m.orgId !== orgId);
    data.documents = data.documents.filter(d => d.orgId !== orgId);
    data.cases = data.cases.filter(c => c.orgId !== orgId);
    data.events = data.events.filter(e => e.orgId !== orgId);
    store.save(data);
    try {
      const readNotifs = JSON.parse(localStorage.getItem(READ_NOTIFS_KEY) || '{}');
      delete readNotifs[orgId];
      localStorage.setItem(READ_NOTIFS_KEY, JSON.stringify(readNotifs));
    } catch (e) {}
    window.location.reload();
  },

  resetSystem: () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(READ_NOTIFS_KEY);
    window.location.reload();
  }
};
