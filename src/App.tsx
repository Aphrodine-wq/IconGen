import * as React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import GenerationStudio from './pages/GenerationStudio';
import ExportConfig from './pages/ExportConfig';
import ModelManager from './pages/ModelManager';
import ProjectLibrary from './pages/ProjectLibrary';
import Settings from './pages/Settings';
import LandingPage from './pages/LandingPage';
import { ToastProvider } from './components/ui/Toast';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { OnboardingWizard } from './components/onboarding/OnboardingWizard';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

function App() {
  const [showOnboarding, setShowOnboarding] = React.useState(false);

  React.useEffect(() => {
    // Check if user has completed onboarding
    const hasOnboarded = localStorage.getItem('icongen_onboarded') === 'true';
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';

    // Show onboarding for authenticated users who haven't onboarded
    if (isAuthenticated && !hasOnboarded) {
      setShowOnboarding(true);
    }
  }, []);

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
  };

  return (
    <ErrorBoundary>
      <ToastProvider>
        {showOnboarding && (
          <OnboardingWizard onComplete={handleOnboardingComplete} />
        )}
        <HashRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />

            <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/generate" element={<GenerationStudio />} />
              <Route path="/export" element={<ExportConfig />} />
              <Route path="/models" element={<ModelManager />} />
              <Route path="/library" element={<ProjectLibrary />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
