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
  containerRef: React.RefObject<HTMLElement>;
}

export const RadarBackground: React.FC<RadarBackgroundProps> = ({ containerRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pingsRef = useRef<Ping[]>([]);
  const animationFrameRef = useRef<number>();
  const sweepAngleRef = useRef(0);
  const dimensionsRef = useRef({ width: 0, height: 0 });
  const opacityRef = useRef(1);
  const isDismountingRef = useRef(false);

  // Helper to generate a new ping
  const generatePing = (width: number, height: number): Ping | null => {
    const centerX = width / 2;
    const centerY = height / 2;
    const maxPossibleRadius = Math.min(width, height) / 2;
    const margin = 24;
    const deadZoneRadius = maxPossibleRadius * 0.2;
    
    // Safety check: if width/height are too small
    if (width < margin * 2 || height < margin * 2) return null;

    let attempts = 0;
    while (attempts < 50) {
      attempts++;
      const angle = Math.random() * Math.PI * 2;
      const radius = deadZoneRadius + Math.random() * (maxPossibleRadius * 0.95 - deadZoneRadius);
      
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;

      // Check boundaries
      if (x < margin || x > width - margin || y < margin || y > height - margin) continue;

      // Check distance from other pings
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
        angle: (angle * 180 / Math.PI + 360) % 360,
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
      
      // Global fade out on dismount
      if (isDismountingRef.current) {
        opacityRef.current = Math.max(0, opacityRef.current - 0.025); // ~400ms at 60fps
        if (opacityRef.current <= 0) {
          cancelAnimationFrame(animationFrameRef.current!);
          return;
        }
      }
      ctx.globalAlpha = opacityRef.current;

      const centerX = width / 2;
      const centerY = height / 2;

      // 1. Draw Grid
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)'; // primary-blue with 10% opacity
      ctx.lineWidth = 1;
      const maxRadius = Math.max(width, height);
      for (let r = 50; r < maxRadius; r += 50) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Update Sweep Angle
      // 360 degrees in 4 seconds = 90 deg/sec
      const deltaTime = 16.67; // Assuming 60fps for simplification, but better use delta
      sweepAngleRef.current = (sweepAngleRef.current + 1.5) % 360; // ~4 seconds for full rotation (1.5 * 60 = 90 deg/s)

      // 3. Update and Draw Pings
      const currentAngle = sweepAngleRef.current;
      
      // Maintain pool of pings
      if (pingsRef.current.length < 5 && Math.random() < 0.05) {
        const newPing = generatePing(width, height);
        if (newPing) pingsRef.current.push(newPing);
      }

      pingsRef.current = pingsRef.current.filter(p => p.state !== 'dead');

      pingsRef.current.forEach(ping => {
        // Activation check
        if (ping.state === 'waiting') {
          const angleDiff = Math.abs((currentAngle - ping.angle + 360 + 180) % 360 - 180);
          if (angleDiff < 2) {
            ping.state = 'active';
            ping.activationTime = time;
          }
        }

        if (ping.state === 'active' && ping.activationTime !== null) {
          const elapsed = time - ping.activationTime;
          const fadeInDuration = 200;
          const pulseDuration = 2500;
          const fadeOutDuration = 600;
          const totalDuration = fadeInDuration + pulseDuration + fadeOutDuration;

          if (elapsed > totalDuration) {
            ping.state = 'dead';
            return;
          }

          let alpha = 0;
          if (elapsed < fadeInDuration) {
            alpha = elapsed / fadeInDuration;
          } else if (elapsed < fadeInDuration + pulseDuration) {
            alpha = 1;
          } else {
            alpha = 1 - (elapsed - (fadeInDuration + pulseDuration)) / fadeOutDuration;
          }

          // Draw Ping
          ctx.save();
          ctx.translate(ping.x, ping.y);
          
          // Core
          ctx.fillStyle = `rgba(59, 130, 246, ${alpha})`;
          ctx.beginPath();
          ctx.arc(0, 0, 2, 0, Math.PI * 2);
          ctx.fill();

          // Pulse Halo
          const pulsePhase = (elapsed % 1000) / 1000;
          const haloSize = 4 + pulsePhase * 12;
          const haloAlpha = alpha * (1 - pulsePhase);
          ctx.strokeStyle = `rgba(59, 130, 246, ${haloAlpha})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, haloSize, 0, Math.PI * 2);
          ctx.stroke();

          ctx.restore();
        }
      });

      // 4. Draw Sweep (Cone)
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate((sweepAngleRef.current - 90) * Math.PI / 180);

      const coneGradient = ctx.createConicGradient(0, 0, 0);
      coneGradient.addColorStop(0, 'rgba(59, 130, 246, 0.4)');
      coneGradient.addColorStop(60 / 360, 'rgba(59, 130, 246, 0)');
      
      ctx.fillStyle = coneGradient;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, maxRadius, 0, 60 * Math.PI / 180);
      ctx.closePath();
      ctx.fill();

      // Leading edge line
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
      resizeObserver.disconnect();
      // animationFrameRef cancellation is handled inside the loop for the fade out
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0"
      style={{ mixBlendMode: 'screen' }}
    />
  );
};
