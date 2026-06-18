import React, { useState } from 'react';
import { api } from '../services/api';

interface LoginProps {
  onLoginSuccess: (user: any) => void;
  onNavigateToRegister: () => void;
}

export default function Login({ onLoginSuccess, onNavigateToRegister }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.auth.login({ email, password });
      if (response.success) {
        localStorage.setItem('gym_token', response.token);
        localStorage.setItem('gym_user', JSON.stringify(response.user));
        onLoginSuccess(response.user);
      }
    } catch (err: any) {
      setError(err.message || 'Kirishda xatolik yuz berdi. Parol yoki emailni tekshiring.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSelect = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px'
    }}>
      <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '420px', padding: '35px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>💪</div>
          <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>GYM MASTER</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Tizimga kirish uchun ma'lumotlarni kiriting</p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid var(--color-danger)',
            color: 'var(--color-danger)',
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>Email Manzili</label>
            <input
              type="email"
              className="glow-input"
              placeholder="example@gym.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px', color: 'var(--text-muted)' }}>Parol</label>
            <input
              type="password"
              className="glow-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '10px' }}>
            {loading ? <div className="spinner" /> : 'Kirish'}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Akkountingiz yo'qmi?{' '}
            <span
              onClick={onNavigateToRegister}
              style={{ color: 'var(--accent-neon)', cursor: 'pointer', fontWeight: '600' }}
            >
              Ro'yxatdan o'tish
            </span>
          </p>
        </div>

        {/* Quick Testing Credentials */}
        <div style={{
          marginTop: '30px',
          paddingTop: '20px',
          borderTop: '1px solid var(--border-glass)'
        }}>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px', fontWeight: '600', textAlign: 'center' }}>
            Tezkor testlash (Rollar bo'yicha kirish):
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              onClick={() => handleQuickSelect('admin@gym.com', 'Admin123!')}
              className="btn-secondary"
              style={{ padding: '8px', fontSize: '12px', justifyContent: 'flex-start' }}
            >
              👑 Admin sifatida kirish
            </button>
            <button
              onClick={() => handleQuickSelect('trainer@gym.com', 'Trainer123!')}
              className="btn-secondary"
              style={{ padding: '8px', fontSize: '12px', justifyContent: 'flex-start' }}
            >
              🏋️‍♂️ Murabbiy sifatida kirish
            </button>
            <button
              onClick={() => handleQuickSelect('client@gym.com', 'Client123!')}
              className="btn-secondary"
              style={{ padding: '8px', fontSize: '12px', justifyContent: 'flex-start' }}
            >
              👤 Mijoz sifatida kirish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
