import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/common/ToastContainer';
import { BackendStatusBadge } from './components/common/BackendStatusBadge';
import { LandingPage } from './components/landing/LandingPage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { OrganizerDashboard } from './components/organizer/OrganizerDashboard';
import { AttendeeDashboard } from './components/attendee/AttendeeDashboard';
import { LoginPage } from './components/login/LoginPage';
import { Role } from './types';

const AppContent: React.FC = () => {
  const { currentUser } = useApp();
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'dashboard'>('landing');

  const handleLoginSuccess = (_role: Role) => {
    setCurrentView('dashboard');
  };

  if (currentView === 'landing') {
    return (
      <>
        <LandingPage
          onOpenLogin={() => setCurrentView('login')}
          onOpenRegister={() => setCurrentView('login')}
        />
        <BackendStatusBadge />
        <ToastContainer />
      </>
    );
  }

  if (currentView === 'login') {
    return (
      <>
        <LoginPage
          onBackToHome={() => setCurrentView('landing')}
          onLoginSuccess={handleLoginSuccess}
        />
        <BackendStatusBadge />
        <ToastContainer />
      </>
    );
  }

  // Admin has dedicated full-screen layout with left sidebar and top bar
  if (currentUser.role === 'admin') {
    return (
      <>
        <AdminDashboard onLogout={() => setCurrentView('landing')} />
        <BackendStatusBadge />
        <ToastContainer />
      </>
    );
  }

  // Event Organizer has dedicated full-screen SaaS layout with left sidebar and top bar
  if (currentUser.role === 'organizer') {
    return (
      <>
        <OrganizerDashboard onLogout={() => setCurrentView('landing')} />
        <BackendStatusBadge />
        <ToastContainer />
      </>
    );
  }

  // Attendee has dedicated full-screen SaaS layout with left sidebar and top bar
  return (
    <>
      <AttendeeDashboard onLogout={() => setCurrentView('landing')} />
      <BackendStatusBadge />
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
