import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  originalOpacity: number;
  opacity: number;
  speed: number;
  factor: number;
}

interface ShootingStar {
  x: number;
  y: number;
  dx: number;
  dy: number;
  length: number;
  speed: number;
  active: boolean;
}

export default function CyberMotivationBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize starry sky
    const starsCount = 120;
    const stars: Star[] = Array.from({ length: starsCount }, () => {
      const size = 0.5 + Math.random() * 1.5;
      const opacity = 0.2 + Math.random() * 0.8;
      return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size,
        originalOpacity: opacity,
        opacity,
        speed: 0.005 + Math.random() * 0.015,
        factor: Math.random() > 0.5 ? 1 : -1,
      };
    });

    // Shooting stars
    const shootingStar: ShootingStar = {
      x: 0,
      y: 0,
      dx: 0,
      dy: 0,
      length: 0,
      speed: 0,
      active: false,
    };

    const triggerShootingStar = (w: number, h: number) => {
      shootingStar.x = Math.random() * w * 0.8;
      shootingStar.y = Math.random() * h * 0.4;
      shootingStar.speed = 10 + Math.random() * 15;
      const angle = Math.PI / 6 + (Math.random() * Math.PI) / 12; // angle between 30 and 45 degrees
      shootingStar.dx = Math.cos(angle) * shootingStar.speed;
      shootingStar.dy = Math.sin(angle) * shootingStar.speed;
      shootingStar.length = 80 + Math.random() * 120;
      shootingStar.active = true;
    };

    const drawNebula = (w: number, h: number, time: number) => {
      // Cosmic glowing nebulas shifting slowly
      const c1x = w * 0.25 + Math.sin(time * 0.0001) * 80;
      const c1y = h * 0.35 + Math.cos(time * 0.00008) * 80;
      const rad1 = ctx.createRadialGradient(c1x, c1y, 50, c1x, c1y, w * 0.5);
      rad1.addColorStop(0, 'rgba(30, 20, 80, 0.25)');
      rad1.addColorStop(0.5, 'rgba(80, 20, 120, 0.08)');
      rad1.addColorStop(1, 'transparent');
      ctx.fillStyle = rad1;
      ctx.beginPath();
      ctx.arc(c1x, c1y, w * 0.5, 0, Math.PI * 2);
      ctx.fill();

      const c2x = w * 0.75 + Math.cos(time * 0.00012) * 100;
      const c2y = h * 0.65 + Math.sin(time * 0.00009) * 100;
      const rad2 = ctx.createRadialGradient(c2x, c2y, 50, c2x, c2y, w * 0.6);
      rad2.addColorStop(0, 'rgba(10, 45, 90, 0.28)');
      rad2.addColorStop(0.5, 'rgba(20, 80, 100, 0.08)');
      rad2.addColorStop(1, 'transparent');
      ctx.fillStyle = rad2;
      ctx.beginPath();
      ctx.arc(c2x, c2y, w * 0.6, 0, Math.PI * 2);
      ctx.fill();
    };

    const render = (time: number) => {
      const w = canvas.width;
      const h = canvas.height;

      // Dark night sky base gradient
      const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
      baseGrad.addColorStop(0, '#02040a');
      baseGrad.addColorStop(0.5, '#050a18');
      baseGrad.addColorStop(1, '#020307');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, w, h);

      // Draw Cosmic nebulas
      drawNebula(w, h, time);

      // Draw & Twinkle Stars
      stars.forEach((star) => {
        // Shifting positions on resize safely
        if (star.x > w) star.x = Math.random() * w;
        if (star.y > h) star.y = Math.random() * h;

        // Animate twinkle
        star.opacity += star.speed * star.factor;
        if (star.opacity > 1) {
          star.opacity = 1;
          star.factor = -1;
        } else if (star.opacity < 0.1) {
          star.opacity = 0.1;
          star.factor = 1;
        }

        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Periodic shooting star trigger
      if (!shootingStar.active && Math.random() < 0.003) {
        triggerShootingStar(w, h);
      }

      // Draw & update shooting star
      if (shootingStar.active) {
        ctx.save();
        const grad = ctx.createLinearGradient(
          shootingStar.x,
          shootingStar.y,
          shootingStar.x - shootingStar.dx,
          shootingStar.y - shootingStar.dy
        );
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.3, 'rgba(0, 242, 254, 0.6)');
        grad.addColorStop(1, 'transparent');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(shootingStar.x - shootingStar.dx * 0.8, shootingStar.y - shootingStar.dy * 0.8);
        ctx.stroke();
        ctx.restore();

        // Update positions
        shootingStar.x += shootingStar.dx;
        shootingStar.y += shootingStar.dy;

        // Check bounds
        if (
          shootingStar.x > w ||
          shootingStar.y > h ||
          shootingStar.x < 0 ||
          shootingStar.y < 0
        ) {
          shootingStar.active = false;
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        pointerEvents: 'none',
        display: 'block',
      }}
    />
  );
}
