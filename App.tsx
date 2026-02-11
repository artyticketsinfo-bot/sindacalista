
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import MembersList from './pages/MembersList';
import CasesList from './pages/CasesList';
import DocumentsVault from './pages/DocumentsVault';
import CalendarView from './pages/CalendarView';
import DocumentGenerator from './pages/DocumentGenerator';
import Settings from './pages/Settings';
import Onboarding from './pages/Onboarding';
import { UserRole, User, Organization } from './types';
import { store } from './lib/store';

const App: React.FC = () => {
  const [currentOrg, setCurrentOrg] = useState<Organization | null>(() => {
    const data = store.getData();
    return data.organizations[0] || null;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    if (!currentOrg) return null;
    return {
      id: 'admin-1',
      name: 'Amministratore',
      role: UserRole.ADMIN,
      email: 'admin@sindacatopro.it',
      orgId: currentOrg.id
    };
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Handle new organization creation
  const handleOnboardingComplete = (orgName: string) => {
    const newOrg = store.createOrganization(orgName);
    setCurrentOrg(newOrg);
    setCurrentUser({
      id: 'admin-1',
      name: 'Amministratore',
      role: UserRole.ADMIN,
      email: `admin@${orgName.toLowerCase().replace(/\s/g, '')}.it`,
      orgId: newOrg.id
    });
  };

  if (!currentOrg || !currentUser) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <Router>
      <div className="flex h-screen bg-slate-50 overflow-hidden relative">
        <Sidebar 
          role={currentUser.role} 
          orgName={currentOrg.name} 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)} 
        />

        <div className="flex flex-col flex-1 overflow-hidden w-full">
          <Header 
            user={currentUser} 
            orgName={currentOrg.name} 
            onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
          />

          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <Routes>
              <Route path="/" element={<Dashboard orgId={currentOrg.id} />} />
              <Route path="/members" element={<MembersList orgId={currentOrg.id} />} />
              <Route path="/cases" element={<CasesList orgId={currentOrg.id} />} />
              <Route path="/documents" element={<DocumentsVault orgId={currentOrg.id} />} />
              <Route path="/calendar" element={<CalendarView orgId={currentOrg.id} />} />
              <Route path="/generator" element={<DocumentGenerator orgId={currentOrg.id} />} />
              <Route path="/settings" element={<Settings orgId={currentOrg.id} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
};

export default App;