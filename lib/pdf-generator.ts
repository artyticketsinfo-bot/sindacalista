
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { Member, LegalCase } from '../types';

/* Removed explicit module augmentation for jspdf to avoid environment-specific type resolution errors. 
   Using (doc as any) casting for autotable method calls and property access instead. */

const BRAND_BLUE = [37, 99, 235]; // #2563eb
const LIGHT_GREY = [241, 245, 249];

const addHeader = (doc: jsPDF, orgName: string, title: string) => {
  // Brand Header
  doc.setFillColor(BRAND_BLUE[0], BRAND_BLUE[1], BRAND_BLUE[2]);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('Gestione Sindacale', 15, 20);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`PIATTAFORMA GESTIONALE - ${orgName.toUpperCase()}`, 15, 28);
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 210 - 15, 20, { align: 'right' });
  
  const now = new Date().toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  doc.setFontSize(8);
  doc.text(`Generato il: ${now}`, 210 - 15, 28, { align: 'right' });
};

export const pdfGenerator = {
  // Export a list of members
  exportMembersList: (orgName: string, members: Member[]) => {
    const doc = new jsPDF();
    addHeader(doc, orgName, 'ANAGRAFICA ISCRITTI');
    
    const tableData = members.map(m => [
      `${m.firstName} ${m.lastName}`,
      m.fiscalCode,
      m.company,
      m.contractType,
      new Date(m.registrationDate).toLocaleDateString('it-IT'),
      m.status === 'active' ? 'Attivo' : 'Cessato'
    ]);

    /* Cast doc to any to access autotable injected method */
    (doc as any).autoTable({
      startY: 50,
      head: [['Nominativo', 'Codice Fiscale', 'Azienda', 'Contratto', 'Data Iscr.', 'Stato']],
      body: tableData,
      headStyles: { fillStyle: BRAND_BLUE, textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: LIGHT_GREY },
      margin: { top: 50 },
      styles: { fontSize: 9, cellPadding: 4 }
    });

    doc.save(`iscritti_${orgName.toLowerCase().replace(/\s/g, '_')}.pdf`);
  },

  // Export detail for a single member
  exportMemberDetail: (orgName: string, member: Member) => {
    const doc = new jsPDF();
    addHeader(doc, orgName, 'SCHEDA ISCRITTO');
    
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(51, 65, 85);
    doc.text(`${member.firstName} ${member.lastName}`, 15, 55);
    
    /* Cast doc to any to access autotable injected method */
    (doc as any).autoTable({
      startY: 65,
      body: [
        ['Email', member.email],
        ['Telefono', member.phone],
        ['Codice Fiscale', member.fiscalCode],
        ['Azienda', member.company],
        ['Contratto', member.contractType],
        ['Data Registrazione', new Date(member.registrationDate).toLocaleDateString('it-IT')],
        ['Stato Iscrizione', member.status === 'active' ? 'ATTIVO' : 'CESSATO']
      ],
      styles: { cellPadding: 6, fontSize: 11 },
      columnStyles: { 0: { fontStyle: 'bold', width: 60 } }
    });
    
    doc.save(`scheda_${member.lastName.toLowerCase()}_${member.firstName.toLowerCase()}.pdf`);
  },

  // Export case details
  exportCaseDetail: (orgName: string, legalCase: LegalCase, memberName: string) => {
    const doc = new jsPDF();
    addHeader(doc, orgName, 'DETTAGLIO PRATICA');
    
    doc.setFontSize(16);
    doc.setTextColor(51, 65, 85);
    doc.text(legalCase.title, 15, 55);
    
    /* Cast doc to any to access autotable injected method */
    (doc as any).autoTable({
      startY: 65,
      body: [
        ['ID Pratica', legalCase.id.substring(0, 8).toUpperCase()],
        ['Iscritto Interessato', memberName],
        ['Tipo Pratica', legalCase.type],
        ['Priorità', legalCase.priority],
        ['Stato Attuale', legalCase.status],
        ['Scadenza Prevista', legalCase.deadline || 'Non impostata']
      ],
      styles: { cellPadding: 6, fontSize: 11 },
      columnStyles: { 0: { fontStyle: 'bold', width: 60 } }
    });

    doc.setFontSize(12);
    /* Cast doc to any to access previous autotable position data */
    const finalY = (doc as any).autoTable.previous.finalY;
    doc.text('Descrizione e Note:', 15, finalY + 15);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const splitDesc = doc.splitTextToSize(legalCase.description || 'Nessuna descrizione fornita.', 180);
    doc.text(splitDesc, 15, finalY + 22);

    doc.save(`pratica_${legalCase.id.substring(0, 4)}.pdf`);
  },

  // Download AI generated text as professional PDF
  downloadGeneratedDoc: (orgName: string, text: string, title: string) => {
    const doc = new jsPDF();
    addHeader(doc, orgName, 'DOCUMENTO SINDACALE');
    
    doc.setFontSize(16);
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.text(title.toUpperCase(), 15, 55);
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    
    const splitText = doc.splitTextToSize(text, 180);
    doc.text(splitText, 15, 70, { lineHeightFactor: 1.5 });
    
    doc.save(`${title.toLowerCase().replace(/\s/g, '_')}.pdf`);
  }
};