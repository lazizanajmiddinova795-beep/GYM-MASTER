import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { t, type Language } from '../services/translations';

interface ClientDashboardProps {
  user: any;
  onLogout: () => void;
  onProfileUpdate: (updatedUser: any) => void;
  theme: string;
  setTheme: (t: string) => void;
  font: string;
  setFont: (f: string) => void;
  language: Language;
  setLanguage: (l: any) => void;
}

export default function ClientDashboard({
  user,
  onLogout,
  onProfileUpdate,
  theme,
  setTheme,
  font,
  setFont,
  language,
  setLanguage
}: ClientDashboardProps) {
  const [activeTab, setActiveTab] = useState('summary');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [profile, setProfile] = useState<any>({
    height: null,
    weight: null,
    bmi: null,
    goal: '',
    medicalConditions: '',
    emergencyContact: '',
  });
  
  const [membership, setMembership] = useState<any>(null);
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [foodLogs, setFoodLogs] = useState<any[]>([]);
  const [dailyCalData, setDailyCalData] = useState<any>({
    caloriesConsumed: 0,
    caloriesBurned: 0,
    netCalories: 0,
  });

  // Food log form
  const [foodModalOpen, setFoodModalOpen] = useState(false);
  const [mealType, setMealType] = useState('breakfast');
  const [foodItemsName, setFoodItemsName] = useState('');
  const [foodCal, setFoodCal] = useState('350');
  const [foodProt, setFoodProt] = useState('20');
  const [foodCarb, setFoodCarb] = useState('45');
  const [foodFat, setFoodFat] = useState('10');

  // Activity log form
  const [actModalOpen, setActModalOpen] = useState(false);
  const [actSteps, setActSteps] = useState('8000');
  const [actMinutes, setActMinutes] = useState('45');
  const [actBurned, setActBurned] = useState('400');
  const [actSleep, setActSleep] = useState('8');
  const [actMood, setActMood] = useState('8');
  const [actHeartRate, setActHeartRate] = useState('72');
  const [actBloodPressure, setActBloodPressure] = useState('120/80');
  const [actOxygen, setActOxygen] = useState('98');
  const [actNotes, setActNotes] = useState('');

  // Profile Form fields
  const [profName, setProfName] = useState(user.fullName);
  const [profPhone, setProfPhone] = useState(user.phone);
  const [profHeight, setProfHeight] = useState('');
  const [profWeight, setProfWeight] = useState('');
  const [profGoal, setProfGoal] = useState('');
  const [profMedical, setProfMedical] = useState('');
  const [profEmergency, setProfEmergency] = useState('');

  // CRM requests state
  const [leads, setLeads] = useState<any[]>([]);
  const [reqModalOpen, setReqModalOpen] = useState(false);
  const [reqType, setReqType] = useState('callback');
  const [reqNotes, setReqNotes] = useState('');

  // Notifications
  const [alertMsg, setAlertMsg] = useState('');
  const [alertType, setAlertType] = useState('success');

  // Client CRM & Notifications Center States
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);

  // Feedback states
  const [availableTrainers, setAvailableTrainers] = useState<any[]>([]);
  const [fbTrainerId, setFbTrainerId] = useState('');
  const [fbRating, setFbRating] = useState(5);
  const [fbComment, setFbComment] = useState('');


  const showNotification = (msg: string, type = 'success') => {
    setAlertMsg(msg);
    setAlertType(type);
    setTimeout(() => setAlertMsg(''), 4000);
  };

  const loadNotifications = async () => {
    try {
      const res = await api.crm.getNotifications();
      if (res.success) {
        setNotifications(res.data);
        setUnreadCount(res.data.filter((n: any) => !n.isRead).length);
      }
    } catch (err) {}
  };

  const handleMarkRead = async (id: string) => {
    try {
      const res = await api.crm.markNotificationRead(id);
      if (res.success) {
        loadNotifications();
      }
    } catch (err) {}
  };

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.crm.createFeedback({
        trainerId: fbTrainerId || null,
        rating: fbRating,
        comment: fbComment,
      });
      if (res.success) {
        showNotification(t('broadcastSent', language));
        setFbTrainerId('');
        setFbRating(5);
        setFbComment('');
      }
    } catch (err: any) {
      showNotification(err.message || 'Fikr yuborishda xatolik', 'danger');
    }
  };

  const loadData = async () => {
    try {
      // Profile
      const pRes = await api.client.getProfile();
      if (pRes.success) {
        setProfile(pRes.data);
        setProfHeight(pRes.data.height ? String(pRes.data.height) : '');
        setProfWeight(pRes.data.weight ? String(pRes.data.weight) : '');
        setProfGoal(pRes.data.goal || '');
        setProfMedical(pRes.data.medicalConditions || '');
        setProfEmergency(pRes.data.emergencyContact || '');
      }

      // Membership
      const mRes = await api.client.getMembership();
      if (mRes.success) setMembership(mRes.data);

      // Workouts & available trainers
      const wRes = await api.client.getWorkouts();
      if (wRes.success) {
        setWorkouts(wRes.data);
        const trainersMap: Record<string, any> = {};
        wRes.data.forEach((w: any) => {
          if (w.trainer) {
            trainersMap[w.trainer.id] = w.trainer;
          }
        });
        setAvailableTrainers(Object.values(trainersMap));
      }

      // Food logs
      const fRes = await api.client.getFoodLogs();
      if (fRes.success) setFoodLogs(fRes.data);

      // Daily Calorie
      const cRes = await api.client.getDailyCalories();
      if (cRes.success) setDailyCalData(cRes.data);

      loadNotifications();
      loadLeads();
    } catch (err) {}
  };

  const loadLeads = async () => {
    try {
      const res = await api.crm.getLeads();
      if (res.success) setLeads(res.data);
    } catch (err) {}
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let source = 'Web sayt';
      let titleNote = '';
      if (reqType === 'callback') {
        titleNote = t('callbackReq', language);
      } else if (reqType === 'upgrade') {
        titleNote = t('upgradeReq', language);
      } else if (reqType === 'diet') {
        titleNote = t('dietReq', language);
      }

      const res = await api.crm.createLead({
        fullName: user.fullName,
        phone: user.phone,
        email: user.email,
        source: source,
        status: 'new',
        notes: `[${titleNote}] ${reqNotes}`,
      });

      if (res.success) {
        showNotification(t('requestSuccess', language));
        loadLeads();
        setReqModalOpen(false);
        setReqNotes('');
      }
    } catch (err: any) {
      showNotification(err.message || 'Xatolik yuz berdi', 'danger');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Submit Food Log
  const handleLogFood = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.client.logFood({
        mealType,
        foodItems: [{ name: foodItemsName, qty: '1 ta' }],
        totalCalories: Number(foodCal),
        protein: Number(foodProt),
        carbs: Number(foodCarb),
        fat: Number(foodFat)
      });
      if (res.success) {
        if (window.triggerCelebration) {
          window.triggerCelebration(t('foodLogSuccess', language), "To'g'ri ovqatlanish - kelajakdagi natijalarning tamal toshi!");
        } else {
          showNotification(t('foodLogSuccess', language));
        }
        setFoodModalOpen(false);
        loadData();
      }
    } catch (err: any) {
      showNotification(err.message || 'Xatolik', 'danger');
    }
  };

  // Submit Activity Log
  const handleLogActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.client.logCalories({
        steps: actSteps,
        activeMinutes: actMinutes,
        caloriesBurned: actBurned,
        sleepHours: actSleep,
        moodScore: actMood,
        heartRate: actHeartRate,
        bloodPressure: actBloodPressure,
        oxygenLevel: actOxygen,
        notes: actNotes
      });
      if (res.success) {
        if (window.triggerCelebration) {
          window.triggerCelebration(t('activityLogSuccess', language), "Kunlik faollik va smart-soat ko'rsatkichlari saqlandi!");
        } else {
          showNotification(t('activityLogSuccess', language));
        }
        setActModalOpen(false);
        loadData();
      }
    } catch (err: any) {
      showNotification(err.message || 'Xatolik', 'danger');
    }
  };

  // Complete Workout
  const handleCompleteWorkout = async (id: string) => {
    try {
      const res = (api.client as any).completeWorkout(id);
      // Since completeWorkout might return a promise, await it
      const response = await res;
      if (response.success) {
        if (window.triggerCelebration) {
          window.triggerCelebration("Mashg'ulot Bajarildi!", "Bugungi sinov muvaffaqiyatli yakunlandi! Siz yanada baquvvatroq bo'ldingiz!");
        } else {
          showNotification("Mashg'ulot bajarildi deb belgilandi!");
        }
        loadData();
      }
    } catch (err: any) {
      showNotification(err.message || 'Xatolik yuz berdi', 'danger');
    }
  };

  // Submit Weight Update
  const handleUpdateWeightDirect = async (wVal: number) => {
    try {
      const res = await api.client.updateWeight(wVal);
      if (res.success) {
        if (window.triggerCelebration) {
          window.triggerCelebration(t('weightUpdateSuccess', language), `Yangi vazn saqlandi: ${wVal} kg. Siz to'g'ri yo'ldasiz!`);
        } else {
          showNotification(t('weightUpdateSuccess', language));
        }
        loadData();
      }
    } catch (err: any) {
      showNotification(err.message || 'Vaznni yangilashda xatolik', 'danger');
    }
  };

  // Submit Profile Form
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.client.updateProfile({
        fullName: profName,
        phone: profPhone,
        height: profHeight,
        weight: profWeight,
        goal: profGoal,
        medicalConditions: profMedical,
        emergencyContact: profEmergency
      });
      if (res.success) {
        showNotification(t('profileUpdateSuccess', language));
        // Update user badge name on top
        onProfileUpdate({
          ...user,
          fullName: profName,
          phone: profPhone
        });
        loadData();
      }
    } catch (err: any) {
      showNotification(err.message || 'Xatolik', 'danger');
    }
  };

  return (
    <div className="app-container">
      {/* Mobile Top Bar */}
      <div className="mobile-header">
        <div className="mobile-logo-container">
          <span style={{ fontSize: '20px' }}>💪</span>
          <span className="logo-text" style={{ fontSize: '18px', fontWeight: 'bold' }}>GYM MASTER</span>
        </div>
        
        <div className="mobile-header-actions">
          {/* Notification Bell Dropdown */}
          <div className="notification-container">
            <button type="button" className="notification-bell-btn" onClick={() => setNotifOpen(!notifOpen)}>
              🔔
              {unreadCount > 0 && <span className="notification-ping"></span>}
            </button>
            
            {notifOpen && (
              <div className="notification-dropdown">
                <div className="notification-dropdown-header">
                  <h4>{t('notifications', language)}</h4>
                  <span className="badge badge-info">{unreadCount} {t('unread', language)}</span>
                </div>
                <div className="notification-list-scroll">
                  {notifications.length === 0 ? (
                    <div className="notification-empty">{t('noNotifications', language)}</div>
                  ) : (
                    notifications.map(n => (
                      <div 
                        key={n.id} 
                        className={`notification-item ${!n.isRead ? 'unread' : ''}`}
                        onClick={() => {
                          handleMarkRead(n.id);
                          setNotifOpen(false);
                        }}
                      >
                        <div className="notification-item-title">{n.title}</div>
                        <div className="notification-item-desc">{n.message}</div>
                        <div className="notification-item-time">
                          {new Date(n.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div className="user-badge-container">
            <div className="user-badge" onClick={() => setUserMenuOpen(!userMenuOpen)}>
              <div className="user-avatar">👤</div>
              <span>{user.fullName.split(' ')[0]}</span>
              <span style={{ fontSize: '10px', marginLeft: '4px', opacity: 0.7 }}>▼</span>
            </div>
            
            {userMenuOpen && (
              <div className="user-dropdown">
                <div className="user-dropdown-info">
                  <span style={{ fontWeight: 'bold', color: '#FFFFFF' }}>{user.fullName}</span>
                  <span style={{ fontSize: '11px', color: 'var(--accent-neon)', textTransform: 'uppercase', marginTop: '2px' }}>
                    {user.role}
                  </span>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item logout-item" onClick={onLogout}>
                  ↩️ {t('logout', language)}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="mobile-bottom-nav">
        <div className={`bottom-nav-item ${activeTab === 'summary' ? 'active' : ''}`} onClick={() => setActiveTab('summary')} title={t('summary', language)}>
          📊
        </div>
        <div className={`bottom-nav-item ${activeTab === 'workouts' ? 'active' : ''}`} onClick={() => setActiveTab('workouts')} title={t('myWorkouts', language)}>
          📅
        </div>
        <div className={`bottom-nav-item ${activeTab === 'nutrition' ? 'active' : ''}`} onClick={() => setActiveTab('nutrition')} title={t('nutrition', language)}>
          🍏
        </div>
        <div className={`bottom-nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')} title={t('clientProfile', language)}>
          👤
        </div>
        <div className={`bottom-nav-item ${activeTab === 'feedback' ? 'active' : ''}`} onClick={() => setActiveTab('feedback')} title={t('ratingFeedback', language)}>
          💬
        </div>
        <div className={`bottom-nav-item ${activeTab === 'crm' ? 'active' : ''}`} onClick={() => setActiveTab('crm')} title={t('myRequests', language)}>
          💼
        </div>
        <div className={`bottom-nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')} title={t('settings', language)}>
          ⚙️
        </div>
      </div>

      {/* Sidebar navigation for desktop */}
      <div className="sidebar">
        <div className="logo-container">
          <div style={{ fontSize: '28px' }}>💪</div>
          <div className="logo-text">GYM MASTER</div>
        </div>

        <ul className="nav-links">
          <li className={`nav-item ${activeTab === 'summary' ? 'active' : ''}`} onClick={() => setActiveTab('summary')}>
            📊 {t('summary', language)}
          </li>
          <li className={`nav-item ${activeTab === 'workouts' ? 'active' : ''}`} onClick={() => setActiveTab('workouts')}>
            📅 {t('myWorkouts', language)}
          </li>
          <li className={`nav-item ${activeTab === 'nutrition' ? 'active' : ''}`} onClick={() => setActiveTab('nutrition')}>
            🍏 {t('nutrition', language)}
          </li>
          <li className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
            👤 {t('clientProfile', language)}
          </li>
          <li className={`nav-item ${activeTab === 'feedback' ? 'active' : ''}`} onClick={() => setActiveTab('feedback')}>
            💬 {t('ratingFeedback', language)}
          </li>
          <li className={`nav-item ${activeTab === 'crm' ? 'active' : ''}`} onClick={() => setActiveTab('crm')}>
            💼 {t('myRequests', language)}
          </li>
          <li className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
            ⚙️ {t('settings', language)}
          </li>
        </ul>
      </div>

      {/* Main Panel Content */}
      <div className="main-content">
        <div className="dashboard-header">
          <div>
            <span style={{ textTransform: 'uppercase', color: 'var(--accent-neon)', fontSize: '12px', fontWeight: 'bold' }}>{t('clientPanel', language)}</span>
            <h2 style={{ fontSize: '28px', marginTop: '4px' }}>{t('hello', language)}, {user.fullName}!</h2>
          </div>
          <div className="desktop-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Notification Bell Dropdown */}
            <div className="notification-container">
              <button type="button" className="notification-bell-btn" onClick={() => setNotifOpen(!notifOpen)}>
                🔔
                {unreadCount > 0 && <span className="notification-ping"></span>}
              </button>
              
              {notifOpen && (
                <div className="notification-dropdown">
                  <div className="notification-dropdown-header">
                    <h4>{t('notifications', language)}</h4>
                    <span className="badge badge-info">{unreadCount} {t('unread', language)}</span>
                  </div>
                  <div className="notification-list-scroll">
                    {notifications.length === 0 ? (
                      <div className="notification-empty">{t('noNotifications', language)}</div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n.id} 
                          className={`notification-item ${!n.isRead ? 'unread' : ''}`}
                          onClick={() => {
                            handleMarkRead(n.id);
                            setNotifOpen(false);
                          }}
                        >
                          <div className="notification-item-title">{n.title}</div>
                          <div className="notification-item-desc">{n.message}</div>
                          <div className="notification-item-time">
                            {new Date(n.createdAt).toLocaleTimeString()}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="user-badge-container">
              <div className="user-badge" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                <div className="user-avatar">👤</div>
                <span>{user.fullName}</span>
                <span style={{ fontSize: '10px', marginLeft: '4px', opacity: 0.7 }}>▼</span>
              </div>
              
              {userMenuOpen && (
                <div className="user-dropdown">
                  <div className="user-dropdown-info">
                    <span style={{ fontWeight: 'bold', color: '#FFFFFF' }}>{user.fullName}</span>
                    <span style={{ fontSize: '11px', color: 'var(--accent-neon)', textTransform: 'uppercase', marginTop: '2px' }}>
                      {user.role}
                    </span>
                  </div>
                  <div className="dropdown-divider"></div>
                  <button className="dropdown-item logout-item" onClick={onLogout}>
                    ↩️ {t('logout', language)}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {alertMsg && (
          <div className={`glass-card animate-fade-in`} style={{
            background: alertType === 'success' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
            borderColor: alertType === 'success' ? 'var(--color-success)' : 'var(--color-danger)',
            color: alertType === 'success' ? 'var(--color-success)' : 'var(--color-danger)',
            padding: '12px 20px',
            marginBottom: '24px',
            fontSize: '14px'
          }}>
            {alertMsg}
          </div>
        )}

        {/* 1. Summary Tab */}
        {activeTab === 'summary' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Quick Metrics Grid */}
            <div className="stats-grid">
              <div className="glass-card stat-card">
                <div className="stat-info">
                  <span className="stat-label">{t('status', language)}</span>
                  <span className="stat-val" style={{ fontSize: '18px', color: 'var(--accent-neon)' }}>
                    {membership ? membership.membership?.name : t('noActiveMembership', language)}
                  </span>
                  {membership && (
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {t('endDateLabel', language)}: {new Date(membership.endDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <div className="stat-icon">💳</div>
              </div>
              <div className="glass-card stat-card">
                <div className="stat-info">
                  <span className="stat-label">{t('weight', language)}</span>
                  <span className="stat-val">{profile.weight || '—'} kg</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', gap: '8px', marginTop: '4px' }}>
                    <button style={{ background: 'none', border: 'none', color: 'var(--accent-neon)', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }} onClick={() => {
                      const newW = window.prompt("Yangi vazningizni kiriting (kg):", String(profile.weight || '70'));
                      if (newW && !isNaN(Number(newW))) handleUpdateWeightDirect(Number(newW));
                    }}>
                      🔄 {t('updateBtn', language)}
                    </button>
                  </span>
                </div>
                <div className="stat-icon">⚖️</div>
              </div>
              <div className="glass-card stat-card">
                <div className="stat-info">
                  <span className="stat-label">{t('bmi', language)}</span>
                  <span className="stat-val" style={{ color: 'var(--color-success)' }}>{profile.bmi || '—'}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {profile.bmi ? (
                      profile.bmi < 18.5 ? t('bmiUnderweight', language) : profile.bmi < 25 ? t('bmiNormal', language) : t('bmiOverweight', language)
                    ) : t('unassigned', language)}
                  </span>
                </div>
                <div className="stat-icon">🩻</div>
              </div>
            </div>

            {/* Daily Calorie Widgets */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              <div className="glass-card">
                <h3 style={{ marginBottom: '16px' }}>{t('caloriesBalance', language)}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{t('eaten', language)}:</span>
                    <strong style={{ color: 'var(--accent-pink)' }}>{dailyCalData.caloriesConsumed} kkal</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{t('burned', language)}:</span>
                    <strong style={{ color: 'var(--accent-neon)' }}>{dailyCalData.caloriesBurned} kkal</strong>
                  </div>
                  <div style={{ height: '1px', background: 'var(--border-glass)' }}></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold' }}>
                    <span>{t('balance', language)}:</span>
                    <span style={{ color: dailyCalData.netCalories <= 2000 ? 'var(--color-success)' : 'var(--color-warning)' }}>
                      {dailyCalData.netCalories} kkal
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                  <button className="btn-primary" style={{ flexGrow: 1 }} onClick={() => setFoodModalOpen(true)}>
                    🍏 {t('addFood', language)}
                  </button>
                  <button className="btn-secondary" style={{ flexGrow: 1 }} onClick={() => setActModalOpen(true)}>
                    🏃‍♂️ {t('addActivity', language)}
                  </button>
                </div>
              </div>

              {/* Recommendations Box */}
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ marginBottom: '16px' }}>{t('giveRecommendation', language)}</h3>
                <p style={{
                  color: 'var(--text-muted)',
                  fontSize: '14px',
                  background: 'rgba(0, 242, 254, 0.03)',
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  borderLeft: '4px solid var(--accent-neon)',
                  lineHeight: '1.6',
                  flexGrow: 1
                }}>
                  {profile.goal || t('feedbackEmpty', language)}
                </p>
              </div>

              {/* Smart Watch Daily Health Telemetry */}
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h3 style={{ marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  ⌚ Smart Watch Telemetriya
                </h3>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>Bugungi kunlik salomatlik ko'rsatkichlari</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flexGrow: 1 }}>
                  
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(240, 47, 194, 0.04)', borderRadius: '12px', border: '1px solid rgba(240, 47, 194, 0.15)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '20px', animation: 'heartbeat 1.2s infinite', display: 'inline-block' }}>❤️</span>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Yurak urishi (Puls)</div>
                        <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#FFFFFF' }}>{dailyCalData.heartRate ? `${dailyCalData.heartRate} bpm` : '—'}</div>
                      </div>
                    </div>
                    {dailyCalData.heartRate && (
                      <span className={`badge ${dailyCalData.heartRate > 100 || dailyCalData.heartRate < 60 ? 'badge-warning' : 'badge-success'}`}>
                        {dailyCalData.heartRate > 100 ? 'Tez' : dailyCalData.heartRate < 60 ? 'Sust' : 'Normal'}
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(0, 242, 254, 0.04)', borderRadius: '12px', border: '1px solid rgba(0, 242, 254, 0.15)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '20px' }}>🩸</span>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Qon bosimi</div>
                        <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#FFFFFF' }}>{dailyCalData.bloodPressure || '—'}</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(16, 185, 129, 0.04)', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '20px' }}>💨</span>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Kislorod darajasi (SpO2)</div>
                        <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#FFFFFF' }}>{dailyCalData.oxygenLevel ? `${dailyCalData.oxygenLevel}%` : '—'}</div>
                      </div>
                    </div>
                    {dailyCalData.oxygenLevel && (
                      <span className={`badge ${dailyCalData.oxygenLevel < 95 ? 'badge-danger' : 'badge-success'}`}>
                        {dailyCalData.oxygenLevel < 95 ? 'Kam' : 'Normal'}
                      </span>
                    )}
                  </div>

                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. Workouts Tab */}
        {activeTab === 'workouts' && (
          <div className="glass-card animate-fade-in">
            <h3 style={{ marginBottom: '20px' }}>{t('workoutHistory', language)}</h3>
            {workouts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>{t('noWorkoutsYet', language)}</p>
            ) : (
              <div className="table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>{t('date', language)}</th>
                      <th>{t('trainer', language)}</th>
                      <th>{t('workoutType', language)}</th>
                      <th>{t('duration', language)}</th>
                      <th>{t('exercisesList', language)}</th>
                      <th>{t('notes', language)}</th>
                      <th>{t('status', language)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workouts.map(w => (
                      <tr key={w.id}>
                        <td>{new Date(w.scheduledDate).toLocaleString()}</td>
                        <td>{w.trainer?.user?.fullName || 'Noma\'lum'}</td>
                        <td style={{ fontWeight: '600' }}>{w.workoutType}</td>
                        <td>{w.durationMinutes} daqiqa</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                            {w.exercises?.map((ex: any, idx: number) => (
                              <span key={idx}>• {ex.name}: {ex.sets} sets x {ex.reps} reps</span>
                            ))}
                          </div>
                        </td>
                        <td>{w.notes || '—'}</td>
                        <td>
                          {w.status === 'scheduled' ? (
                            <button
                              className="btn-primary"
                              style={{ padding: '6px 12px', fontSize: '12px', whiteSpace: 'nowrap' }}
                              onClick={() => handleCompleteWorkout(w.id)}
                            >
                              ✓ Bajarildi
                            </button>
                          ) : (
                            <span className={`badge ${
                              w.status === 'completed' ? 'badge-success' : 'badge-danger'
                            }`}>
                              {w.status === 'completed' ? 'Bajarilgan' : w.status}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 3. Nutrition Tab */}
        {activeTab === 'nutrition' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>{t('foodLogsTitle', language)}</h3>
              <button className="btn-primary" onClick={() => setFoodModalOpen(true)}>
                ➕ {t('addFood', language)}
              </button>
            </div>

            <div className="glass-card">
              <div className="table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>{t('date', language)}</th>
                      <th>{t('nutrition', language)}</th>
                      <th>{t('foodNameQty', language)}</th>
                      <th>{t('calories', language)}</th>
                      <th>{t('protein', language)}</th>
                      <th>{t('carbs', language)}</th>
                      <th>{t('fat', language)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {foodLogs.map(log => (
                      <tr key={log.id}>
                        <td>{new Date(log.trackingDate).toLocaleDateString()}</td>
                        <td>
                          <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
                            {t(log.mealType, language)}
                          </span>
                        </td>
                        <td>
                          {log.foodItems?.map((f: any, i: number) => (
                            <span key={i}>{f.name} ({f.qty})</span>
                          ))}
                        </td>
                        <td style={{ color: 'var(--accent-pink)', fontWeight: 'bold' }}>{log.totalCalories} kkal</td>
                        <td>{log.protein}g</td>
                        <td>{log.carbs}g</td>
                        <td>{log.fat}g</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. Profile Edit Tab */}
        {activeTab === 'profile' && (
          <div className="glass-card animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h3 style={{ marginBottom: '24px' }}>{t('clientProfile', language)}</h3>
            
            <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>{t('fullName', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>{t('phone', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={profPhone}
                  onChange={(e) => setProfPhone(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>{t('height', language)}</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={profHeight}
                    onChange={(e) => setProfHeight(e.target.value)}
                    placeholder="180"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>{t('weight', language)}</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={profWeight}
                    onChange={(e) => setProfWeight(e.target.value)}
                    placeholder="80"
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>{t('emergencyContact', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={profEmergency}
                  onChange={(e) => setProfEmergency(e.target.value)}
                  placeholder="+998901112233"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>{t('medicalConditions', language)}</label>
                <textarea
                  className="glow-input"
                  value={profMedical}
                  onChange={(e) => setProfMedical(e.target.value)}
                  placeholder="Agar biron kasallik yoki jarohat bo'lsa kiriting..."
                  style={{ height: '70px', resize: 'none' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
                {t('save', language)}
              </button>
            </form>
          </div>
        )}

        {/* 5. Feedback / Ratings Tab */}
        {activeTab === 'feedback' && (
          <div className="glass-card animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h3 style={{ marginBottom: '16px' }}>💬 {t('gymRatingTitle', language)}</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '24px' }}>
              {t('ratingDesc', language)}
            </p>

            <form onSubmit={handleSendFeedback} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                  {t('whoToRate', language)}
                </label>
                <select 
                  className="glow-input" 
                  value={fbTrainerId} 
                  onChange={(e) => setFbTrainerId(e.target.value)}
                >
                  <option value="">{t('gymGeneral', language)}</option>
                  {availableTrainers.map(tr => (
                    <option key={tr.id} value={tr.id}>
                      {tr.user?.fullName} ({t('roleTrainer', language)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                  {t('rateStars', language)}
                </label>
                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map(val => (
                    <button
                      key={val}
                      type="button"
                      className={`star-btn ${val <= fbRating ? 'star-filled' : ''}`}
                      onClick={() => setFbRating(val)}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                  {t('yourComment', language)}
                </label>
                <textarea
                  className="glow-input"
                  value={fbComment}
                  onChange={(e) => setFbComment(e.target.value)}
                  placeholder="Mashg'ulotlar qanchalik foydali bo'ldi? Nimalarni yaxshilashimiz mumkin?..."
                  style={{ height: '120px', resize: 'none' }}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
                {t('feedbackSubmit', language)} 🚀
              </button>
            </form>
          </div>
        )}

        {activeTab === 'crm' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3>💼 {t('clientRequestsCRM', language)}</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  {t('clientRequestsJournalDesc', language)}
                </p>
              </div>
              <button className="btn-primary" onClick={() => setReqModalOpen(true)}>
                ➕ {t('sendRequest', language)}
              </button>
            </div>

            <div className="glass-card">
              <h4 style={{ marginBottom: '16px' }}>{t('clientRequestsTitle', language)}</h4>
              <div className="table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>{t('date', language)}</th>
                      <th>{t('requestType', language)}</th>
                      <th>{t('status', language)}</th>
                      <th>{t('assignedTrainer', language)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          {t('noRequestsYet', language)}
                        </td>
                      </tr>
                    ) : (
                      leads.map(ld => {
                        const noteMatch = ld.notes?.match(/^\[(.*?)\]/);
                        const typeText = noteMatch ? noteMatch[1] : t('callbackReq', language);
                        const descText = ld.notes?.replace(/^\[.*?\]/, '').trim();
                        return (
                          <tr key={ld.id}>
                            <td>{new Date(ld.createdAt).toLocaleDateString()}</td>
                            <td>
                              <div><strong>{typeText}</strong></div>
                              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{descText}</div>
                            </td>
                            <td>
                              <span className={`badge ${
                                ld.status === 'converted' ? 'badge-success' : ld.status === 'lost' ? 'badge-danger' : 'badge-info'
                              }`}>
                                {t(ld.status === 'trial_scheduled' ? 'trialScheduledStatus' : ld.status === 'trial_done' ? 'trialDoneStatus' : ld.status + 'Status', language)}
                              </span>
                            </td>
                            <td>
                              {ld.assignedTo ? (
                                <span style={{ color: 'var(--accent-neon)' }}>
                                  {t('assignedLabel', language)}
                                </span>
                              ) : (
                                <span style={{ color: 'var(--text-muted)' }}>{t('unassigned', language)}</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="glass-card animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h3 style={{ marginBottom: '24px' }}>⚙️ {t('settings', language)}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                  {t('theme', language)}
                </label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    className={`btn-secondary ${theme === 'light' ? 'btn-primary' : ''}`}
                    onClick={() => {
                      setTheme('light');
                      localStorage.setItem('gym_theme', 'light');
                    }}
                    style={{ flexGrow: 1 }}
                  >
                    ☀️ {t('lightTheme', language)}
                  </button>
                  <button
                    className={`btn-secondary ${theme === 'dark' ? 'btn-primary' : ''}`}
                    onClick={() => {
                      setTheme('dark');
                      localStorage.setItem('gym_theme', 'dark');
                    }}
                    style={{ flexGrow: 1 }}
                  >
                    🌙 {t('darkTheme', language)}
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                  {t('font', language)}
                </label>
                <select
                  className="glow-input"
                  value={font}
                  onChange={(e) => {
                    setFont(e.target.value);
                    localStorage.setItem('gym_font', e.target.value);
                  }}
                >
                  <option value="font-jakarta">Plus Jakarta Sans</option>
                  <option value="font-outfit">Outfit</option>
                  <option value="font-inter">Inter</option>
                  <option value="font-playfair">Playfair Display</option>
                  <option value="font-fira">Fira Code</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>
                  {t('language', language)}
                </label>
                <select
                  className="glow-input"
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value as any);
                    localStorage.setItem('gym_lang', e.target.value);
                  }}
                >
                  <option value="uz">🇺🇿 O'zbek</option>
                  <option value="en">🇬🇧 English</option>
                  <option value="ru">🇷🇺 Русский</option>
                  <option value="tr">🇹🇷 Türkçe</option>
                  <option value="ar">🇸🇦 العربية</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* A. Log Food Modal */}
      {foodModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h3>{t('addFoodTitle', language)}</h3>
              <button className="modal-close" onClick={() => setFoodModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleLogFood} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('mealTime', language)}</label>
                <select className="glow-input" value={mealType} onChange={(e) => setMealType(e.target.value)}>
                  <option value="breakfast">{t('breakfast', language)}</option>
                  <option value="lunch">{t('lunch', language)}</option>
                  <option value="dinner">{t('dinner', language)}</option>
                  <option value="snack">{t('snack', language)}</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('foodNameQty', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  placeholder="Moshxo'rda / Tuxum va pishloq"
                  value={foodItemsName}
                  onChange={(e) => setFoodItemsName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('calories', language)}</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={foodCal}
                    onChange={(e) => setFoodCal(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('protein', language)}</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={foodProt}
                    onChange={(e) => setFoodProt(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('carbs', language)}</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={foodCarb}
                    onChange={(e) => setFoodCarb(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('fat', language)}</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={foodFat}
                    onChange={(e) => setFoodFat(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                {t('save', language)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* B. Log Activity Modal */}
      {actModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h3>{t('addActivityTitle', language)}</h3>
              <button className="modal-close" onClick={() => setActModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleLogActivity} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('activitySteps', language)}</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={actSteps}
                    onChange={(e) => setActSteps(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('activeMinutes', language)}</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={actMinutes}
                    onChange={(e) => setActMinutes(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('burnedCal', language)} (kkal)</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={actBurned}
                    onChange={(e) => setActBurned(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('sleepHours', language)}</label>
                  <input
                    type="number"
                    step="0.1"
                    className="glow-input"
                    value={actSleep}
                    onChange={(e) => setActSleep(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('moodScore', language)}</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  className="glow-input"
                  value={actMood}
                  onChange={(e) => setActMood(e.target.value)}
                />
              </div>

              <h4 style={{ borderBottom: '1px solid var(--border-glass)', paddingBottom: '6px', color: 'var(--accent-neon)', marginTop: '8px' }}>⌚ Smart Watch Ko'rsatkichlari (Sog'liq)</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Puls (yurak urishi) (bpm)</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={actHeartRate}
                    onChange={(e) => setActHeartRate(e.target.value)}
                    placeholder="72"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Qon bosimi (mmHg)</label>
                  <input
                    type="text"
                    className="glow-input"
                    value={actBloodPressure}
                    onChange={(e) => setActBloodPressure(e.target.value)}
                    placeholder="120/80"
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Kislorod darajasi (SpO2 %)</label>
                <input
                  type="number"
                  className="glow-input"
                  value={actOxygen}
                  onChange={(e) => setActOxygen(e.target.value)}
                  placeholder="98"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('activityNotes', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  placeholder="Bugun o'zimni ancha bardam his qilyapman..."
                  value={actNotes}
                  onChange={(e) => setActNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                {t('save', language)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* C. Send Request Modal */}
      {reqModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h3>{t('sendRequest', language)}</h3>
              <button type="button" className="modal-close" onClick={() => setReqModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleCreateRequest} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('requestType', language)}</label>
                <select className="glow-input" value={reqType} onChange={(e) => setReqType(e.target.value)}>
                  <option value="callback">{t('callbackReq', language)}</option>
                  <option value="upgrade">{t('upgradeReq', language)}</option>
                  <option value="diet">{t('dietReq', language)}</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('yourComment', language)}</label>
                <textarea
                  className="glow-input"
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder="Batafsil ma'lumot qoldiring (masalan: telefon qilish vaqti, qaysi paketga o'tmoqchiligingiz)..."
                  style={{ height: '100px', resize: 'none' }}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                {t('submit', language)}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
