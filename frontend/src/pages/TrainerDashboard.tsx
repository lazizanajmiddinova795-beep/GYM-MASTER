import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { t, type Language } from '../services/translations';

interface TrainerDashboardProps {
  user: any;
  onLogout: () => void;
  theme: string;
  setTheme: (t: string) => void;
  font: string;
  setFont: (f: string) => void;
  language: Language;
  setLanguage: (l: any) => void;
}

export default function TrainerDashboard({
  user,
  onLogout,
  theme,
  setTheme,
  font,
  setFont,
  language,
  setLanguage
}: TrainerDashboardProps) {
  const [activeTab, setActiveTab] = useState('clients');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  const [progressData, setProgressData] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  
  // Selected Client Details
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [clientWorkouts, setClientWorkouts] = useState<any[]>([]);
  
  // Schedule Workout form
  const [workoutModalOpen, setWorkoutModalOpen] = useState(false);
  const [wClientId, setWClientId] = useState('');
  const [wDate, setWDate] = useState('');
  const [wDuration, setWDuration] = useState('60');
  const [wType, setWType] = useState('Kuch mashqlari');
  const [wExercises, setWExercises] = useState('');
  const [wNotes, setWNotes] = useState('');

  // Recommendations form
  const [recModalOpen, setRecModalOpen] = useState(false);
  const [recClientId, setRecClientId] = useState('');
  const [recNotes, setRecNotes] = useState('');

  // Notifications
  const [alertMsg, setAlertMsg] = useState('');
  const [alertType, setAlertType] = useState('success');

  // Trainer CRM & Feedback States
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);

  // CRM States
  const [leads, setLeads] = useState<any[]>([]);
  const [editingLead, setEditingLead] = useState<any>(null);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [lStatus, setLStatus] = useState('');
  const [lNotes, setLNotes] = useState('');

  const isBirthdayToday = (dobString: string) => {
    if (!dobString) return false;
    try {
      const today = new Date();
      const dob = new Date(dobString);
      return today.getDate() === dob.getDate() && today.getMonth() === dob.getMonth();
    } catch (e) {
      return false;
    }
  };


  const showNotification = (msg: string, type = 'success') => {
    setAlertMsg(msg);
    setAlertType(type);
    setTimeout(() => setAlertMsg(''), 4000);
  };

  const loadClients = async () => {
    try {
      const res = await api.trainer.getClients();
      if (res.success) setClients(res.data);
    } catch (err) {}
  };

  const loadProgress = async () => {
    try {
      const res = await api.trainer.getClientsProgress();
      if (res.success) setProgressData(res.data);
    } catch (err) {}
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

  const loadFeedbacks = async () => {
    try {
      const res = await api.crm.getFeedbacks();
      if (res.success) setFeedbacks(res.data);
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

  const loadLeads = async () => {
    try {
      const res = await api.crm.getLeads();
      if (res.success) setLeads(res.data);
    } catch (err) {}
  };

  const loadGroups = async () => {
    try {
      const res = await api.trainer.getGroups();
      if (res.success) setGroups(res.data);
    } catch (err) {}
  };

  const openEditLead = (ld: any) => {
    setEditingLead(ld);
    setLStatus(ld.status);
    setLNotes(ld.notes || '');
    setLeadModalOpen(true);
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.crm.updateLead(editingLead.id, {
        ...editingLead,
        status: lStatus,
        notes: lNotes
      });
      if (res.success) {
        showNotification('Lid ma\'lumotlari saqlandi!');
        loadLeads();
        setLeadModalOpen(false);
      }
    } catch (err: any) {
      showNotification(err.message || 'Xatolik', 'danger');
    }
  };

  useEffect(() => {
    loadClients();
    loadProgress();
    loadNotifications();
    loadFeedbacks();
    loadLeads();
    loadGroups();
  }, []);

  const handleSelectClient = async (clientId: string) => {
    try {
      const res = await api.trainer.getClientById(clientId);
      if (res.success) {
        setSelectedClient(res.data);
        // Load client workouts
        const wRes = await api.trainer.getClientWorkouts(clientId);
        if (wRes.success) setClientWorkouts(wRes.data);
        setActiveTab('client-detail');
      }
    } catch (err) {}
  };

  // Schedule Workout Submit
  const handleScheduleWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // parse exercises from input (expecting array in mock or comma-separated list of exercises)
      const parsedEx = wExercises.split('\n').filter(Boolean).map(ex => {
        const parts = ex.split('-');
        return {
          name: parts[0]?.trim() || ex,
          sets: Number(parts[1]?.trim()) || 4,
          reps: Number(parts[2]?.trim()) || 12
        };
      });

      const res = await api.trainer.createWorkout({
        clientId: wClientId,
        scheduledDate: wDate,
        durationMinutes: wDuration,
        workoutType: wType,
        exercises: parsedEx,
        notes: wNotes
      });

      if (res.success) {
        showNotification('Mashg\'ulot rejasi muvaffaqiyatli saqlandi!');
        setWorkoutModalOpen(false);
        if (selectedClient && selectedClient.id === wClientId) {
          handleSelectClient(wClientId); // reload workouts list
        }
      }
    } catch (err: any) {
      showNotification(err.message || 'Xatolik yuz berdi', 'danger');
    }
  };

  // Give recommendation Submit
  const handleSaveRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.trainer.createRecommendation({
        clientId: recClientId,
        notes: recNotes
      });
      if (res.success) {
        showNotification('Tavsiya muvaffaqiyatli jo\'natildi!');
        setRecModalOpen(false);
        loadClients();
        if (selectedClient && selectedClient.id === recClientId) {
          handleSelectClient(recClientId); // reload
        }
      }
    } catch (err: any) {
      showNotification(err.message || 'Xatolik', 'danger');
    }
  };

  const openWorkoutModal = (cid: string) => {
    setWClientId(cid);
    setWDate('');
    setWDuration('60');
    setWType('Kuch mashqlari');
    setWExercises('Squats - 4 - 12\nBench Press - 4 - 10\nDeadlift - 3 - 8');
    setWNotes('');
    setWorkoutModalOpen(true);
  };

  const openRecModal = (cid: string) => {
    setRecClientId(cid);
    setRecNotes('');
    setRecModalOpen(true);
  };

  const handleCompleteWorkout = async (wId: string, status: string) => {
    try {
      const res = await api.trainer.updateWorkout(wId, { status });
      if (res.success) {
        showNotification(`Mashg'ulot statusi o'zgartirildi: ${status}`);
        if (selectedClient) {
          handleSelectClient(selectedClient.id);
        }
      }
    } catch (err) {}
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
              <div className="user-avatar">🏋️</div>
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
        <div className={`bottom-nav-item ${activeTab === 'clients' ? 'active' : ''}`} onClick={() => setActiveTab('clients')} title={t('myClients', language)}>
          👥
        </div>
        <div className={`bottom-nav-item ${activeTab === 'progress' ? 'active' : ''}`} onClick={() => setActiveTab('progress')} title={t('analytics', language)}>
          📈
        </div>
        <div className={`bottom-nav-item ${activeTab === 'feedbacks' ? 'active' : ''}`} onClick={() => setActiveTab('feedbacks')} title={t('feedbacks', language)}>
          💬
        </div>
        <div className={`bottom-nav-item ${activeTab === 'crm' ? 'active' : ''}`} onClick={() => setActiveTab('crm')} title={t('crm', language)}>
          💼
        </div>
        <div className={`bottom-nav-item ${activeTab === 'groups' ? 'active' : ''}`} onClick={() => setActiveTab('groups')} title={t('groups', language)}>
          👥
        </div>
        <div className={`bottom-nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')} title={t('settings', language)}>
          ⚙️
        </div>
        {selectedClient && (
          <div className={`bottom-nav-item ${activeTab === 'client-detail' ? 'active' : ''}`} onClick={() => setActiveTab('client-detail')} title={`${t('clientProfile', language)}: ${selectedClient.user?.fullName.split(' ')[0]}`}>
            👤
          </div>
        )}
      </div>

      {/* Sidebar navigation for desktop */}
      <div className="sidebar">
        <div className="logo-container">
          <div style={{ fontSize: '28px' }}>💪</div>
          <div className="logo-text">GYM MASTER</div>
        </div>

        <ul className="nav-links">
          <li className={`nav-item ${activeTab === 'clients' ? 'active' : ''}`} onClick={() => setActiveTab('clients')}>
            👥 {t('myClients', language)}
          </li>
          <li className={`nav-item ${activeTab === 'progress' ? 'active' : ''}`} onClick={() => setActiveTab('progress')}>
            📈 {t('analytics', language)}
          </li>
          <li className={`nav-item ${activeTab === 'feedbacks' ? 'active' : ''}`} onClick={() => setActiveTab('feedbacks')}>
            💬 {t('feedbacks', language)}
          </li>
          <li className={`nav-item ${activeTab === 'crm' ? 'active' : ''}`} onClick={() => setActiveTab('crm')}>
            💼 {t('crm', language)}
          </li>
          <li className={`nav-item ${activeTab === 'groups' ? 'active' : ''}`} onClick={() => setActiveTab('groups')}>
            👥 {t('groups', language)}
          </li>
          <li className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
            ⚙️ {t('settings', language)}
          </li>
          {selectedClient && (
            <li className={`nav-item ${activeTab === 'client-detail' ? 'active' : ''}`} onClick={() => setActiveTab('client-detail')}>
              👤 {t('clientProfile', language)}: {selectedClient.user?.fullName.split(' ')[0]}
            </li>
          )}
        </ul>
      </div>

      {/* Main Panel Content */}
      <div className="main-content">
        <div className="dashboard-header">
          <div>
            <span style={{ textTransform: 'uppercase', color: 'var(--accent-neon)', fontSize: '12px', fontWeight: 'bold' }}>{t('trainerPanel', language)}</span>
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
                <div className="user-avatar">🏋️</div>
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

        {/* 1. Clients List Tab */}
        {activeTab === 'clients' && (
          <div className="glass-card animate-fade-in">
            <h3 style={{ marginBottom: '20px' }}>{t('myGymClients', language)}</h3>
            <div className="table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{t('client', language)}</th>
                    <th>{t('phone', language)}</th>
                    <th>{t('fitnessGoal', language)}</th>
                    <th>{t('weight', language)} / {t('height', language)}</th>
                    <th>BMI</th>
                    <th style={{ textAlign: 'right' }}>{t('actions', language)}</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map(c => (
                    <tr key={c.id}>
                      <td>
                        <div style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {c.user?.fullName}
                          {isBirthdayToday(c.user?.dateOfBirth) && (
                            <span style={{ fontSize: '14px', animation: 'spin 4s linear infinite', cursor: 'help' }} title="Bugun mijozning tug'ilgan kuni! 🎂">🎂</span>
                          )}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{c.user?.email}</div>
                      </td>
                      <td>{c.user?.phone}</td>
                      <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.goal || t('unassigned', language)}
                      </td>
                      <td>
                        {c.weight ? `${c.weight} kg` : '—'} / {c.height ? `${c.height} sm` : '—'}
                      </td>
                      <td>
                        <span className={`badge ${
                          !c.bmi ? 'badge-info' : c.bmi < 18.5 ? 'badge-warning' : c.bmi < 25 ? 'badge-success' : 'badge-danger'
                        }`}>
                          {c.bmi || t('unassigned', language)}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleSelectClient(c.id)}>
                            🔍 {t('details', language)}
                          </button>
                          <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => openWorkoutModal(c.id)}>
                            📅 {t('workoutHistory', language)}
                          </button>
                          <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => openRecModal(c.id)}>
                            💡 {t('giveRecommendation', language)}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. Client Details Tab */}
        {activeTab === 'client-detail' && selectedClient && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Top Back Action */}
            <button className="btn-secondary" style={{ width: 'fit-content' }} onClick={() => setActiveTab('clients')}>
              ← {t('myClients', language)}
            </button>

            {/* Profile Overview Card */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary-glow)', fontSize: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', color: '#000' }}>👤</div>
                <h3 style={{ fontSize: '20px' }}>{selectedClient.user?.fullName}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>{selectedClient.user?.email}</p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', borderTop: '1px solid var(--border-glass)', paddingTop: '20px', fontSize: '13px', textAlign: 'left' }}>
                  <div><strong>{t('phone', language)}:</strong> {selectedClient.user?.phone}</div>
                  <div><strong>{t('dob', language)}:</strong> {selectedClient.user?.dateOfBirth || t('unassigned', language)}</div>
                  <div><strong>{t('gender', language)}:</strong> {selectedClient.user?.gender === 'male' ? t('male', language) : t('female', language)}</div>
                </div>
              </div>

              {/* Health Metrics & Target Goals */}
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <h3>{t('healthMetrics', language)}</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '6px' }}>{t('height', language)}</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{selectedClient.height || '—'}</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '6px' }}>{t('weight', language)}</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{selectedClient.weight || '—'}</div>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '6px' }}>{t('bmi', language)}</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--accent-neon)' }}>{selectedClient.bmi || '—'}</div>
                  </div>
                </div>

                <div style={{ marginTop: '10px' }}>
                  <strong>{t('fitnessGoal', language)}:</strong>
                  <p style={{ marginTop: '6px', color: 'var(--text-muted)', fontSize: '14px', background: 'rgba(255,255,255,0.01)', padding: '12px', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--accent-neon)' }}>
                    {selectedClient.goal || t('feedbackEmpty', language)}
                  </p>
                </div>

                <div>
                  <strong>{t('medicalConditions', language)}:</strong>
                  <p style={{ marginTop: '6px', color: 'var(--text-muted)', fontSize: '14px' }}>
                    {selectedClient.medicalConditions || t('feedbackEmpty', language)}
                  </p>
                </div>
              </div>
            </div>

            {/* Daily Smart Watch & Health Logs */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3>⌚ Kunlik Smart Watch va Salomatlik Kundaligi</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '250px', overflowY: 'auto' }}>
                {!selectedClient.activityLogs || selectedClient.activityLogs.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Smart watch ma'lumotlari kiritilmagan</p>
                ) : (
                  selectedClient.activityLogs.map((al: any) => (
                    <div key={al.id} style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-glass)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '8px', color: 'var(--text-muted)' }}>
                        <span>{new Date(al.activityDate).toLocaleDateString()}</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px', fontSize: '13px' }}>
                        <div>👟 Steps: <b>{al.steps?.toLocaleString() || '—'}</b></div>
                        <div>🔥 Calories: <b>{al.caloriesBurned?.toLocaleString() || '—'}</b></div>
                        <div>⏱️ Active: <b>{al.activeMinutes ? `${al.activeMinutes} min` : '—'}</b></div>
                        <div>😴 Sleep: <b>{al.sleepHours ? `${al.sleepHours} hrs` : '—'}</b></div>
                        <div>❤️ Puls: <b>{al.heartRate ? `${al.heartRate} bpm` : '—'}</b></div>
                        <div>🩸 Bosim: <b>{al.bloodPressure || '—'}</b></div>
                        <div>💨 SpO2: <b>{al.oxygenLevel ? `${al.oxygenLevel}%` : '—'}</b></div>
                      </div>
                      {al.notes && <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px', fontStyle: 'italic' }}>"{al.notes}"</div>}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Client Workouts List */}
            <div className="glass-card">
              <h3>{t('workoutHistory', language)}</h3>
              <div className="table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>{t('date', language)}</th>
                      <th>{t('workoutType', language)}</th>
                      <th>{t('duration', language)}</th>
                      <th>{t('exercisesList', language)}</th>
                      <th>{t('notes', language)}</th>
                      <th>{t('status', language)}</th>
                      <th style={{ textAlign: 'right' }}>{t('actions', language)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientWorkouts.map(w => {
                      let exArray = [];
                      try {
                        exArray = JSON.parse(w.exercises || '[]');
                      } catch (e) {
                        exArray = w.exercises || [];
                      }
                      return (
                        <tr key={w.id}>
                          <td>{new Date(w.scheduledDate).toLocaleString()}</td>
                          <td style={{ fontWeight: '600' }}>{w.workoutType}</td>
                          <td>{w.durationMinutes} {t('duration', language).toLowerCase().includes('min') ? 'min' : 'daqiqa'}</td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                              {exArray.map((ex: any, idx: number) => (
                                <span key={idx}>• {ex.name}: {ex.sets} {t('sets', language)} x {ex.reps} {t('reps', language)}</span>
                              ))}
                            </div>
                          </td>
                          <td>{w.notes || '—'}</td>
                          <td>
                            <span className={`badge ${
                              w.status === 'completed' ? 'badge-success' : w.status === 'scheduled' ? 'badge-info' : 'badge-danger'
                            }`}>
                              {w.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {w.status === 'scheduled' && (
                              <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                                <button className="btn-secondary" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => handleCompleteWorkout(w.id, 'completed')}>
                                  ✓ {t('complete', language)}
                                </button>
                                <button className="btn-danger" style={{ padding: '4px 8px', fontSize: '11px' }} onClick={() => handleCompleteWorkout(w.id, 'cancelled')}>
                                  ✕ {t('cancelBtn', language)}
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 3. Progress Analytics Tab */}
        {activeTab === 'progress' && (
          <div className="glass-card animate-fade-in">
            <h3 style={{ marginBottom: '20px' }}>{t('progressAnalysis', language)}</h3>
            <div className="table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{t('fullName', language)}</th>
                    <th>{t('weight', language)}</th>
                    <th>{t('height', language)}</th>
                    <th>BMI</th>
                    <th>{t('averageCalories', language)}</th>
                    <th>{t('averageSteps', language)}</th>
                  </tr>
                </thead>
                <tbody>
                  {progressData.map((p, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: '600' }}>{p.fullName}</td>
                      <td>{p.weight ? `${p.weight} kg` : '—'}</td>
                      <td>{p.height ? `${p.height} sm` : '—'}</td>
                      <td>
                        <span className={`badge ${
                          !p.bmi ? 'badge-info' : p.bmi < 18.5 ? 'badge-warning' : p.bmi < 25 ? 'badge-success' : 'badge-danger'
                        }`}>
                          {p.bmi || 'Kiritilmagan'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--accent-pink)', fontWeight: 'bold' }}>{p.avgCalories ? `${p.avgCalories} kkal` : '—'}</td>
                      <td style={{ color: 'var(--accent-neon)', fontWeight: 'bold' }}>{p.avgSteps ? `${p.avgSteps.toLocaleString()} ${t('activitySteps', language).toLowerCase().includes('step') ? 'steps' : 'qadam'}` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. Feedbacks list Tab */}
        {activeTab === 'feedbacks' && (
          <div className="glass-card animate-fade-in">
            <h3 style={{ marginBottom: '20px' }}>💬 {t('feedbackTitle', language)}</h3>
            <div className="feedback-grid">
              {feedbacks.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>{t('feedbackEmpty', language)}</p>
              ) : (
                feedbacks.map(fb => (
                  <div key={fb.id} className="feedback-row-card">
                    <div className="feedback-row-header">
                      <span style={{ fontWeight: '700', fontSize: '14px' }}>{fb.clientName}</span>
                      <span className="feedback-stars-display">{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</span>
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                      "{fb.comment || 'Izohsiz baholangan'}"
                    </p>
                    <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)', marginTop: '8px', textAlign: 'right' }}>
                      {new Date(fb.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'crm' && (
          <div className="glass-card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3>💼 {t('crmSales', language)}</h3>
              <button className="btn-secondary" onClick={loadLeads}>
                🔄 {t('refresh', language)}
              </button>
            </div>

            <div className="table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{t('fullName', language)}</th>
                    <th>{t('phone', language)}</th>
                    <th>{t('source', language)}</th>
                    <th>{t('status', language)}</th>
                    <th>{t('notes', language)}</th>
                    <th style={{ textAlign: 'right' }}>{t('actions', language)}</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        {t('noClientsLeadAssigned', language)}
                      </td>
                    </tr>
                  ) : (
                    leads.map(ld => (
                      <tr key={ld.id}>
                        <td style={{ fontWeight: '600' }}>{ld.fullName}</td>
                        <td>{ld.phone}</td>
                        <td>{ld.source}</td>
                        <td>
                          <span className={`badge ${
                            ld.status === 'converted' ? 'badge-success' : ld.status === 'lost' ? 'badge-danger' : 'badge-info'
                          }`}>
                            {t(ld.status === 'trial_scheduled' ? 'trialScheduledStatus' : ld.status === 'trial_done' ? 'trialDoneStatus' : ld.status + 'Status', language)}
                          </span>
                        </td>
                        <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {ld.notes || '—'}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => openEditLead(ld)}>
                              ✏️ {t('edit', language)}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'groups' && (
          <div className="glass-card animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3>👥 {t('groups', language)}</h3>
              <button className="btn-secondary" onClick={loadGroups}>
                🔄 {t('refresh', language)}
              </button>
            </div>

            <div className="table-wrapper">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{t('groupName', language)}</th>
                    <th>{t('scheduleTime', language)}</th>
                    <th>{t('myClients', language)}</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        {t('noGroupsYet', language)}
                      </td>
                    </tr>
                  ) : (
                    groups.map(grp => (
                      <tr key={grp.id}>
                        <td>
                          <span style={{ fontWeight: '600' }}>{grp.name}</span>
                        </td>
                        <td>{grp.schedule}</td>
                        <td>
                          {grp.clients?.length === 0 ? (
                            <span style={{ color: 'var(--text-muted)' }}>—</span>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              {grp.clients?.map((cl: any) => (
                                <div key={cl.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ fontWeight: '500' }}>👤 {cl.user?.fullName}</span>
                                  <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>({cl.user?.phone})</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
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

      {/* A. Schedule Workout Modal */}
      {workoutModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h3>{t('scheduleWorkout', language)}</h3>
              <button className="modal-close" onClick={() => setWorkoutModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleScheduleWorkout} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('date', language)}</label>
                <input
                  type="datetime-local"
                  className="glow-input"
                  value={wDate}
                  onChange={(e) => setWDate(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('duration', language)}</label>
                  <input
                    type="number"
                    className="glow-input"
                    value={wDuration}
                    onChange={(e) => setWDuration(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('workoutType', language)}</label>
                  <input
                    type="text"
                    className="glow-input"
                    value={wType}
                    onChange={(e) => setWType(e.target.value)}
                    placeholder="Kuch mashqlari / Kardio"
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('exercisesList', language)}</label>
                <textarea
                  className="glow-input"
                  value={wExercises}
                  onChange={(e) => setWExercises(e.target.value)}
                  placeholder="Squats - 4 - 12&#10;Bench Press - 4 - 10"
                  style={{ height: '100px', resize: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('notes', language)}</label>
                <input
                  type="text"
                  className="glow-input"
                  value={wNotes}
                  onChange={(e) => setWNotes(e.target.value)}
                  placeholder="Zalga kirishdan oldin suv iching."
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                {t('save', language)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* B. Recommendations Modal */}
      {recModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h3>{t('giveRecommendation', language)}</h3>
              <button className="modal-close" onClick={() => setRecModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSaveRecommendation} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('notes', language)}</label>
                <textarea
                  className="glow-input"
                  value={recNotes}
                  onChange={(e) => setRecNotes(e.target.value)}
                  placeholder="Kuniga 2 litr suv, haftada 3 marta kardio, ko'proq oqsil iste'mol qilish..."
                  style={{ height: '150px', resize: 'none' }}
                  required
                />
              </div>

              <button type="submit" className="btn-primary">
                {t('save', language)}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Lead Edit Modal */}
      {leadModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h3>{t('edit', language)} ({editingLead?.fullName})</h3>
              <button type="button" className="modal-close" onClick={() => setLeadModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSaveLead} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>Status</label>
                <select className="glow-input" value={lStatus} onChange={(e) => setLStatus(e.target.value)}>
                  <option value="new">{t('newStatus', language)}</option>
                  <option value="contacted">{t('contactedStatus', language)}</option>
                  <option value="trial_scheduled">{t('trialScheduledStatus', language)}</option>
                  <option value="trial_done">{t('trialDoneStatus', language)}</option>
                  <option value="converted">{t('convertedStatus', language)}</option>
                  <option value="lost">{t('lostStatus', language)}</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{t('leadNotes', language)}</label>
                <textarea
                  className="glow-input"
                  value={lNotes}
                  onChange={(e) => setLNotes(e.target.value)}
                  style={{ height: '100px', resize: 'none' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '12px' }}>
                {t('save', language)}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
