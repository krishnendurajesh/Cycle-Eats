import { useState, useEffect } from 'react';
import './index.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Header from './components/layout/Header';
import BottomNav from './components/layout/BottomNav';
import Auth from './pages/Auth';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import CycleTracker from './pages/CycleTracker';
import Nutrition from './pages/Nutrition';
import EmergencyDelivery from './pages/EmergencyDelivery';
import Community from './pages/Community';
import CareCircle from './pages/CareCircle';
import Profile from './pages/Profile';

function AppContent() {
  const { user, profile, loading, signOut } = useAuth();
  const [activePage, setActivePage] = useState('home');
  const [setupTimeout, setSetupTimeout] = useState(false);

  console.log('[App] Auth State:', { loading, user: user?.id, profile: !!profile });

  // Safety timeout for "Setting up your space" screen
  useEffect(() => {
    let timer;
    if (user && !profile && !loading) {
      timer = setTimeout(() => {
        console.warn('[App] Profile setup timeout reached');
        setSetupTimeout(true);
      }, 8000); // 8 seconds timeout
    }

    return () => {
      clearTimeout(timer);
      setSetupTimeout(false);
    };
  }, [user, profile, loading]);

  const handleNavigate = (pageId) => {
    setActivePage(pageId);
    window.scrollTo(0, 0);
  };

  if (loading) {
    return (
      <div className="app loading-screen">
        <div className="loading-content">
          <div className="loading-logo rotate-slow">🌸</div>
          <p>Serving Cycle Eats...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  // Defensive check: if profile is expected but still null after timeout
  if (user && !profile) {
    console.log('[App] User exists but profile is missing, waiting for AuthContext...');
    return (
      <div className="app loading-screen">
        <div className="loading-content">
          <div className="loading-logo">🌸</div>
          <h3>Setting up your space...</h3>
          <p>We're almost ready.</p>
          {setupTimeout && (
            <div className="timeout-actions animate-fade-in" style={{ marginTop: '20px' }}>
              <p style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '15px' }}>
                Taking longer than expected?
              </p>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button
                  onClick={() => window.location.reload()}
                  className="auth-tab active"
                  style={{ padding: '8px 16px', borderRadius: '20px', fontSize: '0.9rem' }}
                >
                  🔄 Refresh
                </button>
                <button
                  onClick={() => signOut()}
                  className="auth-tab"
                  style={{ padding: '8px 16px', borderRadius: '20px', fontSize: '0.9rem' }}
                >
                  🚪 Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (profile && profile.onboarding_completed === false) {
    return <Onboarding />;
  }

  // Render the main app with defense
  const renderPage = () => {
    const pageProps = { onNavigate: handleNavigate };

    switch (activePage) {
      case 'home': return <Home {...pageProps} />;
      case 'cycle': return <CycleTracker {...pageProps} />;
      case 'nutrition': return <Nutrition {...pageProps} />;
      case 'community': return <Community {...pageProps} />;
      case 'care': return <CareCircle {...pageProps} />;
      case 'delivery': return <EmergencyDelivery {...pageProps} />;
      case 'profile': return <Profile {...pageProps} />;
      default: return <Home {...pageProps} />;
    }
  };

  return (
    <div className="app">
      <Header
        userName={profile?.display_name || 'User'}
        onNavigate={handleNavigate}
      />
      <main className="main-content">
        {renderPage()}
      </main>
      <BottomNav
        activePage={activePage}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
