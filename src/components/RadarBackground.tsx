import React, { useEffect, useRef } from 'react';

interface Ping {
  id: string;
  x: number;
  y: number;
  angle: number;
  radius: number;
  state: 'waiting' | 'active' | 'dead';
  startTime: number;
  activationTime: number | null;
}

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
    // The radar area is bounded by the rectangle, but conceptually it's a circle that fits
    const maxPossibleRadius = Math.sqrt(Math.pow(width / 2, 2) + Math.pow(height / 2, 2));
    const margin = 24;
    const deadZoneRadius = maxPossibleRadius * 0.2;
    
    if (width < margin * 2 || height < margin * 2) return null;

    let attempts = 0;
    while (attempts < 50) {
      attempts++;
      const angleDeg = Math.random() * 360;
      const angleRad = (angleDeg - 90) * Math.PI / 180;
      const radius = deadZoneRadius + Math.random() * (maxPossibleRadius * 0.9 - deadZoneRadius);
      
      const x = centerX + Math.cos(angleRad) * radius;
      const y = centerY + Math.sin(angleRad) * radius;

      // Rule 1: Must be INSIDE the rectangle
      if (x < margin || x > width - margin || y < margin || y > height - margin) continue;

      // Rule 1: Min distance 60px
      const tooClose = pingsRef.current.some(p => {
        const dx = p.x - x;
        const dy = p.y - y;
        return Math.sqrt(dx * dx + dy * dy) < 60;
      });

      if (tooClose) continue;

      return {
        id: Math.random().toString(36).substr(2, 9),
        x,
        y,
        angle: angleDeg,
        radius,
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
      dimensionsRef.current = { width: rect.width, height: rect.height };
      canvas.width = rect.width;
      canvas.height = rect.height;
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
        opacityRef.current = Math.max(0, opacityRef.current - 0.025);
        if (opacityRef.current <= 0) return;
      }
      ctx.globalAlpha = opacityRef.current;

      const centerX = width / 2;
      const centerY = height / 2;
      const maxRadius = Math.sqrt(Math.pow(width / 2, 2) + Math.pow(height / 2, 2));

      // 1. Draw Grid (Rule 7)
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)'; 
      ctx.lineWidth = 1;
      for (let r = 50; r < maxRadius; r += 80) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Update Sweep Angle (Rule 2 & 5)
      // 360 degrees in 4 seconds = 90 deg/sec
      // 90 / 60 = 1.5 deg per frame at 60fps
      sweepAngleRef.current = (sweepAngleRef.current + 1.5) % 360;

      // 3. Update and Draw Pings (Rule 1, 2, 3, 4)
      if (pingsRef.current.length < 7 && Math.random() < 0.02) {
        const newPing = generatePing(width, height);
        if (newPing) pingsRef.current.push(newPing);
      }

      pingsRef.current = pingsRef.current.filter(p => p.state !== 'dead');

      pingsRef.current.forEach(ping => {
        const currentSweep = sweepAngleRef.current;
        
        if (ping.state === 'waiting') {
          // Angle sync (Rule 2): tolerance of +/- 2 degrees
          const angleDiff = (currentSweep - ping.angle + 360) % 360;
          if (angleDiff < 2) {
            ping.state = 'active';
            ping.activationTime = time;
          }
        }

        if (ping.state === 'active' && ping.activationTime !== null) {
          const elapsed = time - ping.activationTime;
          const fadeIn = 200;
          const pulse = 2500;
          const fadeOut = 600;
          const total = fadeIn + pulse + fadeOut;

          if (elapsed > total) {
            ping.state = 'dead';
            return;
          }

          let alpha = 0;
          if (elapsed < fadeIn) {
            alpha = elapsed / fadeIn;
          } else if (elapsed < fadeIn + pulse) {
            alpha = 1;
          } else {
            alpha = 1 - (elapsed - (fadeIn + pulse)) / fadeOut;
          }

          // Draw Ping (Rule 7)
          ctx.save();
          ctx.translate(ping.x, ping.y);
          
          // Outer glow/halo
          const pulsePhase = (elapsed % 1200) / 1200;
          const haloSize = 4 + pulsePhase * 16;
          const haloAlpha = alpha * (1 - pulsePhase) * 0.5;
          ctx.strokeStyle = `rgba(59, 130, 246, ${haloAlpha})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, haloSize, 0, Math.PI * 2);
          ctx.stroke();

          // Main dot
          ctx.fillStyle = `rgba(59, 130, 246, ${alpha})`;
          ctx.beginPath();
          ctx.arc(0, 0, 3, 0, Math.PI * 2);
          ctx.fill();
          
          ctx.shadowBlur = 10;
          ctx.shadowColor = 'rgba(59, 130, 246, 0.8)';
          ctx.fill();

          ctx.restore();
        }
      });

      // 4. Draw Sweep (Rule 5)
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate((sweepAngleRef.current - 90) * Math.PI / 180);

      // Conic gradient for the trailing tail (60 degrees)
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, maxRadius);
      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.3)');
      gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');
      
      ctx.fillStyle = gradient;
      
      // We use a path to clip the radial gradient to a 60 degree sector
      ctx.beginPath();
      ctx.moveTo(0, 0);
      // Drawing backward from 0 to -60 degrees
      ctx.arc(0, 0, maxRadius, -60 * Math.PI / 180, 0);
      ctx.closePath();
      ctx.fill();

      // Leading edge line (Rule 7)
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)';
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
      resizeObserver.disconnect();
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0"
    />
  );
};
