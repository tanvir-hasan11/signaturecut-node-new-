import React from 'react';
import { AdminSignIn } from './components/admin/AdminSignIn';
import { AdminWorkspace } from './components/admin/AdminWorkspace';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicHome } from './components/public/PublicHome';
import { SalonProvider, useSalon } from './context/SalonContext';

const AppRouter: React.FC = () => {
  const { route, adminUser, authReady } = useSalon();

  if (route === 'admin-signin') {
    return <AdminSignIn />;
  }
  if (route === 'admin') {
    if (!authReady) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md">
          Verifying studio session...
        </div>
      );
    }
    return adminUser ? <AdminWorkspace /> : <AdminSignIn />;
  }
  return <PublicHome />;
};

export default function App() {
  return (
    <ErrorBoundary>
      <SalonProvider>
        <AppRouter />
      </SalonProvider>
    </ErrorBoundary>
  );
}
