import { useEffect, useState, useRef } from 'react';

// Setup global trigger function on window object for easy call
declare global {
  interface Window {
    triggerCelebration: (title?: string, message?: string) => void;
  }
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
  glowing: boolean;
}

export default function TaskCelebration() {
  const [active, setActive] = useState(false);
  const [title, setTitle] = useState('Mashg\'ulot Bajarildi!');
  const [subtitle, setSubtitle] = useState('Marralar Sari!');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number | null>(null);

  // Play sci-fi synth sound using Web Audio API
  const playCelebrateSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      // Synth oscillator 1: pitch sweep
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.45);
      
      gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);

      // Synth oscillator 2: high chime
      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(523.25, ctx.currentTime + 0.1); // C5
      chime.frequency.setValueAtTime(659.25, ctx.currentTime + 0.2); // E5
      chime.frequency.setValueAtTime(783.99, ctx.currentTime + 0.3); // G5
      chime.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.4); // C6
      
      chimeGain.gain.setValueAtTime(0.1, ctx.currentTime);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
      
      chime.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chime.start();
      chime.stop(ctx.currentTime + 0.7);
    } catch (e) {
      console.warn("Web Audio API not allowed/supported:", e);
    }
  };

  useEffect(() => {
    window.triggerCelebration = (customTitle?: string, customMsg?: string) => {
      setTitle(customTitle || 'Mashg\'ulot Bajarildi!');
      setSubtitle(customMsg || 'Siz yanada kuchli bo\'ldingiz! To\'xtamang!');
      setActive(true);
      playCelebrateSound();
      
      // Initialize particles
      const canvas = canvasRef.current;
      if (canvas) {
        const particles: Particle[] = [];
        const colors = ['#00F2FE', '#F02FC2', '#3B82F6', '#10B981', '#FFD700', '#FF007F'];
        const w = window.innerWidth;
        const h = window.innerHeight;
        
        // Spawn central explosion
        for (let i = 0; i < 80; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2 + Math.random() * 8;
          particles.push({
            x: w / 2,
            y: h / 2 - 50,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.5, // slight upward gravity drag
            radius: 2 + Math.random() * 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: 1.0,
            decay: 0.01 + Math.random() * 0.02,
            glowing: Math.random() > 0.3
          });
        }
        
        // Left side shooter
        for (let i = 0; i < 30; i++) {
          const angle = -Math.PI / 4 - Math.random() * (Math.PI / 4);
          const speed = 5 + Math.random() * 12;
          particles.push({
            x: 0,
            y: h,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 2 + Math.random() * 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: 1.0,
            decay: 0.008 + Math.random() * 0.015,
            glowing: true
          });
        }

        // Right side shooter
        for (let i = 0; i < 30; i++) {
          const angle = -Math.PI * (3/4) + Math.random() * (Math.PI / 4);
          const speed = 5 + Math.random() * 12;
          particles.push({
            x: w,
            y: h,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            radius: 2 + Math.random() * 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: 1.0,
            decay: 0.008 + Math.random() * 0.015,
            glowing: true
          });
        }

        particlesRef.current = particles;
      }

      // Hide after 4.5 seconds
      setTimeout(() => {
        setActive(false);
      }, 4500);
    };

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  // Frame Loop
  useEffect(() => {
    if (!active) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const update = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;

      particles.forEach((p, idx) => {
        // Apply physics
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08; // subtle gravity
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(idx, 1);
          return;
        }

        // Draw
        ctx.save();
        ctx.globalAlpha = p.alpha;
        
        if (p.glowing) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
        }
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();
      });

      if (particles.length > 0) {
        animationFrameRef.current = requestAnimationFrame(update);
      }
    };

    animationFrameRef.current = requestAnimationFrame(update);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(5, 8, 20, 0.75)',
      backdropFilter: 'blur(8px)',
      pointerEvents: 'none',
      userSelect: 'none',
      animation: 'fadeIn 0.3s ease-out'
    }}>
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none'
        }}
      />
      
      <div style={{
        textAlign: 'center',
        padding: '32px 48px',
        borderRadius: '24px',
        background: 'linear-gradient(135deg, rgba(15, 20, 35, 0.9) 0%, rgba(5, 8, 20, 0.95) 100%)',
        border: '2px solid #00F2FE',
        boxShadow: '0 0 30px rgba(0, 242, 254, 0.4), inset 0 0 15px rgba(240, 47, 194, 0.2)',
        maxWidth: '500px',
        animation: 'cyberScaleUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        position: 'relative',
        zIndex: 10
      }}>
        {/* Neon Cyber Glow Accent */}
        <div style={{
          position: 'absolute',
          top: -2,
          left: '10%',
          right: '10%',
          height: '3px',
          background: 'linear-gradient(90deg, transparent, #F02FC2, #00F2FE, transparent)'
        }} />
        
        {/* Animated Icon */}
        <div style={{
          width: '80px',
          height: '80px',
          margin: '0 auto 20px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #00F2FE, #F02FC2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 20px rgba(0, 242, 254, 0.5)',
          animation: 'pulseGlow 2s infinite'
        }}>
          {/* Dumbbell Icon */}
          <span style={{ fontSize: '38px', color: '#050814' }}>💪</span>
        </div>

        <h2 style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '28px',
          fontWeight: 900,
          background: 'linear-gradient(95deg, #00F2FE 0%, #F02FC2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '12px',
          letterSpacing: '1px',
          textTransform: 'uppercase'
        }}>
          {title}
        </h2>
        
        <p style={{
          color: '#E2E8F0',
          fontSize: '16px',
          fontWeight: 500,
          lineHeight: '1.5',
          fontFamily: "'Plus Jakarta Sans', sans-serif"
        }}>
          {subtitle}
        </p>

        {/* Level Up Motif */}
        <div style={{
          marginTop: '20px',
          fontSize: '12px',
          letterSpacing: '3px',
          color: '#00F2FE',
          fontWeight: 'bold',
          opacity: 0.8,
          textTransform: 'uppercase'
        }}>
          +100 XP • LIMITLESS ATHLETE
        </div>
      </div>
      
      {/* Dynamic Keyframes injected style */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes cyberScaleUp {
          0% { transform: scale(0.7) translateY(30px); opacity: 0; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes pulseGlow {
          0% { box-shadow: 0 0 20px rgba(0, 242, 254, 0.5); }
          50% { box-shadow: 0 0 35px rgba(240, 47, 194, 0.8); }
          100% { box-shadow: 0 0 20px rgba(0, 242, 254, 0.5); }
        }
      `}</style>
    </div>
  );
}
