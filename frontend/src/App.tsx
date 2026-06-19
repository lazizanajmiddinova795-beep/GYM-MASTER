import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import TrainerDashboard from './pages/TrainerDashboard';
import ClientDashboard from './pages/ClientDashboard';
import CyberMotivationBackground from './components/CyberMotivationBackground';
import TaskCelebration from './components/TaskCelebration';

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authScreen, setAuthScreen] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(true);

  const [theme, setTheme] = useState(localStorage.getItem('gym_theme') || 'dark');
  const [font, setFont] = useState(localStorage.getItem('gym_font') || 'font-jakarta');
  const [language, setLanguage] = useState(localStorage.getItem('gym_lang') || 'uz');

  useEffect(() => {
    document.body.className = `${theme}-theme ${font}`;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [theme, font, language]);

  useEffect(() => {
    // Restore session from localStorage on startup
    const token = localStorage.getItem('gym_token');
    const userStr = localStorage.getItem('gym_user');
    
    if (token && userStr) {
      try {
        setCurrentUser(JSON.parse(userStr));
      } catch (err) {
        localStorage.removeItem('gym_token');
        localStorage.removeItem('gym_user');
      }
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (user: any) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('gym_token');
    localStorage.removeItem('gym_user');
    setCurrentUser(null);
    setAuthScreen('login');
  };

  const handleProfileUpdate = (updatedUser: any) => {
    localStorage.setItem('gym_user', JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#0B0F19'
      }}>
        <div className="spinner" style={{ width: '48px', height: '48px' }} />
      </div>
    );
  }

  const renderContent = () => {
    // Unauthenticated routing
    if (!currentUser) {
      if (authScreen === 'register') {
        return (
          <Register
            onRegisterSuccess={() => setAuthScreen('login')}
            onNavigateToLogin={() => setAuthScreen('login')}
          />
        );
      }
      return (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onNavigateToRegister={() => setAuthScreen('register')}
        />
      );
    }

    // Authenticated Role-Based Dashboard Routing
    switch (currentUser.role) {
      case 'admin':
        return (
          <AdminDashboard
            user={currentUser}
            onLogout={handleLogout}
            theme={theme}
            setTheme={setTheme}
            font={font}
            setFont={setFont}
            language={language as any}
            setLanguage={setLanguage}
          />
        );
      case 'trainer':
        return (
          <TrainerDashboard
            user={currentUser}
            onLogout={handleLogout}
            theme={theme}
            setTheme={setTheme}
            font={font}
            setFont={setFont}
            language={language as any}
            setLanguage={setLanguage}
          />
        );
      case 'client':
        return (
          <ClientDashboard
            user={currentUser}
            onLogout={handleLogout}
            onProfileUpdate={handleProfileUpdate}
            theme={theme}
            setTheme={setTheme}
            font={font}
            setFont={setFont}
            language={language as any}
            setLanguage={setLanguage}
          />
        );
      default:
        return (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '16px' }}>
            <h3>Noma'lum foydalanuvchi roli!</h3>
            <button className="btn-danger" onClick={handleLogout}>Chiqish</button>
          </div>
        );
    }
  };

  return (
    <>
      <CyberMotivationBackground />
      <TaskCelebration />
      {renderContent()}
    </>
  );
}
