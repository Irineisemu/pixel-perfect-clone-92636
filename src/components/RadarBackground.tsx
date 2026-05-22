import React, { useEffect, useRef } from 'react';

interface Ping {
  id: string;
  x: number;
  y: number;
  angle: number;
  radius: number;
  processName: string;
  state: 'waiting' | 'active' | 'dead';
  startTime: number;
  activationTime: number | null;
}

const LEGAL_PROCESSES = [
  "Mandado de Segurança",
  "Usucapião",
  "Precatórios",
  "Ação Revisional",
  "Habeas Corpus",
  "Danos Morais",
  "Inventário",
  "Cobrança Judiciária",
  "Pensão Alimentícia",
  "Indenizatória",
  "Despejo"
];

interface RadarBackgroundProps {
  containerRef: React.RefObject<HTMLElement | null>;
}

export const RadarBackground: React.FC<RadarBackgroundProps> = ({ containerRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pingsRef = useRef<Ping[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const sweepAngleRef = useRef(0);
  const dimensionsRef = useRef({ width: 0, height: 0 });
  const opacityRef = useRef(1);
  const isDismountingRef = useRef(false);

  const generatePing = (width: number, height: number): Ping | null => {
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(width, height) * 0.42;
    const deadZoneRadius = maxRadius * 0.6; // Increased dead zone to push pings further from center
    
    let attempts = 0;
    while (attempts < 50) {
      attempts++;
      const angleDeg = Math.random() * 360;
      const angleRad = (angleDeg - 90) * Math.PI / 180;
      const radius = Math.sqrt(Math.random() * (maxRadius * maxRadius - deadZoneRadius * deadZoneRadius) + deadZoneRadius * deadZoneRadius);
      
      const x = centerX + Math.cos(angleRad) * radius;
      const y = centerY + Math.sin(angleRad) * radius;

      // Check boundaries for card (estimated 150x50)
      const cardW = 150;
      const cardH = 50;
      const padding = 16;
      
      const fits = x - cardW/2 >= padding && x + cardW/2 <= width - padding &&
                   y - cardH/2 >= padding && y + cardH/2 <= height - padding;

      if (!fits) continue;

      const tooClose = pingsRef.current.some(p => {
        const dx = p.x - x;
        const dy = p.y - y;
        return Math.sqrt(dx * dx + dy * dy) < 120; // Increased distance to prevent overlapping/clumping
      });

      if (tooClose) continue;

      return {
        id: Math.random().toString(36).substr(2, 9),
        x,
        y,
        angle: angleDeg,
        radius,
        processName: LEGAL_PROCESSES[Math.floor(Math.random() * LEGAL_PROCESSES.length)],
        state: 'waiting',
        startTime: performance.now(),
        activationTime: null
      };
    }
    return null;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !containerRef.current) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateDimensions = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      dimensionsRef.current = { width: rect.width, height: rect.height };
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.scale(dpr, dpr);
    };

    const resizeObserver = new ResizeObserver(updateDimensions);
    resizeObserver.observe(containerRef.current);
    updateDimensions();

    const animate = (time: number) => {
      const { width, height } = dimensionsRef.current;
      if (width === 0 || height === 0) {
        animationFrameRef.current = requestAnimationFrame(animate);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      
      if (isDismountingRef.current) {
        opacityRef.current = Math.max(0, opacityRef.current - 0.02);
      }
      ctx.globalAlpha = opacityRef.current;

      const centerX = width / 2;
      const centerY = height / 2;
      const maxRadius = Math.min(width, height) * 0.45;

      // 1. Grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)'; 
      ctx.lineWidth = 1;
      for (let r = 50; r < maxRadius; r += 80) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Sweep Angle (Continuous rotation)
      sweepAngleRef.current = (sweepAngleRef.current + 1.2) % 360;

      // 3. Pings
      if (pingsRef.current.length < 5 && Math.random() < 0.015) {
        const newPing = generatePing(width, height);
        if (newPing) pingsRef.current.push(newPing);
      }

      pingsRef.current = pingsRef.current.filter(p => p.state !== 'dead');

      pingsRef.current.forEach(ping => {
        if (ping.state === 'waiting') {
          const diff = (sweepAngleRef.current - ping.angle + 360) % 360;
          if (diff < 2) {
            ping.state = 'active';
            ping.activationTime = time;
          }
        }

        if (ping.state === 'active' && ping.activationTime !== null) {
          const elapsed = time - ping.activationTime;
          const total = 4500; // Slightly longer duration
          if (elapsed > total) { ping.state = 'dead'; return; }

          const alpha = elapsed < 400 ? elapsed / 400 : elapsed > 3500 ? 1 - (elapsed - 3500) / 1000 : 1;
          
          ctx.save();
          
          // Improved card/label positioning
          const isOnRight = ping.x > centerX;
          const cardWidth = 140;
          const cardHeight = 45;
          const cardX = isOnRight ? ping.x - cardWidth - 15 : ping.x + 15;
          const cardY = ping.y - cardHeight / 2;

          // Shadow for better legibility
          ctx.shadowBlur = 4;
          ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';

          // Draw card background
          ctx.fillStyle = `rgba(8, 15, 30, ${alpha * 0.9})`;
          ctx.strokeStyle = `rgba(59, 130, 246, ${alpha * 0.6})`;
          ctx.lineWidth = 1.5;
          
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(cardX, cardY, cardWidth, cardHeight, 4);
          } else {
            ctx.rect(cardX, cardY, cardWidth, cardHeight);
          }
          ctx.fill();
          ctx.stroke();

          // Reset shadow for text
          ctx.shadowBlur = 0;

          // Draw text - "DETECÇÃO" header
          ctx.fillStyle = `rgba(59, 130, 246, ${alpha})`;
          ctx.font = '700 8px "Inter", sans-serif';
          ctx.fillText('DETECÇÃO DE PROCESSO', cardX + 10, cardY + 16);
          
          // Draw text - Process Name (cleaner font, no monospace if it looks weird)
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.font = '600 11px "Inter", sans-serif';
          const processName = ping.processName.length > 20 ? ping.processName.substring(0, 18) + '...' : ping.processName;
          ctx.fillText(processName, cardX + 10, cardY + 32);

          // Draw dot with glow
          ctx.shadowBlur = 15;
          ctx.shadowColor = 'rgba(59, 130, 246, 0.9)';
          ctx.fillStyle = `rgba(59, 130, 246, ${alpha})`;
          ctx.beginPath();
          ctx.arc(ping.x, ping.y, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // 4. Sweep
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate((sweepAngleRef.current - 90) * Math.PI / 180);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, maxRadius);
      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.2)');
      gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxRadius, -Math.PI / 3, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(maxRadius, 0);
      ctx.stroke();
      ctx.restore();

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      isDismountingRef.current = true;
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      resizeObserver.disconnect();
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0 opacity-40"
    />
  );
};