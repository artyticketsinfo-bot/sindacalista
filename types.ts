
export enum CaseStatus {
  OPEN = 'Aperta',
  IN_PROGRESS = 'In lavorazione',
  PENDING = 'In attesa',
  CLOSED = 'Chiusa'
}

export enum CasePriority {
  LOW = 'Bassa',
  MEDIUM = 'Media',
  HIGH = 'Alta',
  URGENT = 'Urgente'
}

export enum EventStatus {
  SCHEDULED = 'In programma',
  COMPLETED = 'Completato',
  CANCELLED = 'Annullato'
}

export enum UserRole {
  ADMIN = 'Admin',
  OPERATOR = 'Operatore',
  LAWYER = 'Avvocato',
  MEMBER = 'Iscritto'
}

export interface Organization {
  id: string;
  name: string;
  logo?: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  orgId: string;
}

export interface Member {
  id: string;
  orgId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  fiscalCode: string;
  company: string;
  contractType: string;
  registrationDate: string;
  status: 'active' | 'inactive';
}

export interface Document {
  id: string;
  orgId: string;
  title: string;
  category: 'Contratto' | 'Busta Paga' | 'Ricorso' | 'Lettera Disciplinare' | 'Altro';
  uploadDate: string;
  memberId: string;
  fileSize: string;
  fileType: string;
}

export interface LegalCase {
  id: string;
  orgId: string;
  title: string;
  memberId: string;
  type: string;
  status: CaseStatus;
  priority: CasePriority;
  deadline: string;
  description: string;
}

export interface CalendarEvent {
  id: string;
  orgId: string;
  title: string;
  description?: string;
  date: string; // ISO YYYY-MM-DD
  time: string; // HH:mm
  type: 'Appuntamento' | 'Udienza' | 'Riunione' | 'Scadenza';
  priority: CasePriority;
  status: EventStatus;
  memberId?: string;
  caseId?: string;
}
