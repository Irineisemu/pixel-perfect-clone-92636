import { useState, useEffect, useRef, useMemo, memo } from "react";
import { motion, AnimatePresence, useAnimationFrame, useMotionValue, MotionValue } from "framer-motion";

const JUSRADAR = "JUSRADAR";
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";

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
  "Despejo",
  "Busca e Apreensão",
  "Reintegração de Posse",
  "Ação Monitória",
  "Execução de Título",
  "Divórcio",
  "Guarda Compartilhada",
  "Interdição",
  "Liminar Deferida",
  "Tutela de Urgência"
];

interface BlipData {
  id: string;
  angle: number;
  distance: number;
  processName: string;
  lastScannedAt: number;
}

export const JusRadarReveal = () => {
  const [displayText, setDisplayText] = useState("");
  const [isScrambling, setIsScrambling] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [showSweep, setShowSweep] = useState(false);
  const [blips, setBlips] = useState<BlipData[]>([]);
  const radarAngleMV = useMotionValue(0);
  const isExitingRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Use useAnimationFrame to update radar angle for perfect sync
  useAnimationFrame((time) => {
    // Rotation continues even during fade-out
    // 360 degrees in 5 seconds (5000ms)
    const angle = (time / 5000 * 360) % 360;
    radarAngleMV.set(angle);
  });

  const generateBlips = () => {
    const newBlips: BlipData[] = [];
    const maxRadius = 190;
    const deadZone = maxRadius * 0.3; // Rule: 30% dead zone
    
    for (let i = 0; i < 4; i++) {
      let attempts = 0;
      let valid = false;
      while (attempts < 20 && !valid) {
        attempts++;
        const angle = (i * 90) + 10 + Math.random() * 70;
        const distance = deadZone + Math.random() * (maxRadius - deadZone);
        
        // Check boundaries for the card (estimated width 160, height 60)
        // Center is (0,0) in relative terms for this check
        const rad = (angle - 90) * (Math.PI / 180);
        const x = Math.cos(rad) * distance;
        const y = Math.sin(rad) * distance;
        
        // Container is max-w-lg (512px), but let's be safer with 480px total width
        // and ~400px height. Center is (0,0).
        const cardW = 160;
        const cardH = 60;
        const margin = 16;
        const boundsX = 240 - margin;
        const boundsY = 200 - margin;

        // The card can be to the left or right of the point.
        // We'll decide placement in the visual component, but here we check if it fits at all.
        const fitsRight = (x + cardW <= boundsX) && (x >= -boundsX) && (Math.abs(y) + cardH/2 <= boundsY);
        const fitsLeft = (x - cardW >= -boundsX) && (x <= boundsX) && (Math.abs(y) + cardH/2 <= boundsY);

        if (fitsRight || fitsLeft) {
          newBlips.push({
            id: Math.random().toString(36).substr(2, 9),
            angle,
            distance,
            processName: LEGAL_PROCESSES[Math.floor(Math.random() * LEGAL_PROCESSES.length)],
            lastScannedAt: 0
          });
          valid = true;
        }
      }
    }
    return newBlips;
  };

  useEffect(() => {
    if (showSweep) {
      setBlips(generateBlips());
    } else {
      // Don't clear immediately to allow fade-out
      const timer = setTimeout(() => {
        if (!showSweep) setBlips([]);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [showSweep]);

  useEffect(() => {
    let isActive = true;

    const runAnimation = async () => {
      while (isActive) {
        // Step 1: Reset state for fresh start
        setIsFinished(false);
        setIsScrambling(false);
        setShowSweep(false);
        setDisplayText("");
        
        // Wait for potential exit animations to clear
        await new Promise((resolve) => setTimeout(resolve, 800));
        if (!isActive) return;

        // Phase 1: Typing JUSRADAR
        for (let i = 0; i <= JUSRADAR.length; i++) {
          if (!isActive) return;
          setDisplayText(JUSRADAR.slice(0, i));
          await new Promise((resolve) => setTimeout(resolve, 100)); // Slightly more deliberate typing
        }

        // Delay before scrambling
        if (!isActive) return;
        await new Promise((resolve) => setTimeout(resolve, 600));
        setIsScrambling(true);

        // Phase 2: Scrambling with smoother transition to JUSRADAR
        let iterations = 0;
        const scramblePromise = new Promise<void>((resolve) => {
          const interval = setInterval(() => {
            if (!isActive) {
              clearInterval(interval);
              resolve();
              return;
            }

            setDisplayText((prev) =>
              prev
                .split("")
                .map((_, i) => {
                  if (iterations > i * 2 + 15) return JUSRADAR[i];
                  return CHARS[Math.floor(Math.random() * CHARS.length)];
                })
                .join("")
            );

            iterations++;

            if (iterations > JUSRADAR.length * 2 + 25) {
              clearInterval(interval);
              setTimeout(resolve, 300);
            }
          }, 50);
        });

        await scramblePromise;
        if (!isActive) return;

        // Phase 3: Reveal Logo & Trigger Sweep
        setIsFinished(true);
        
        // Small delay to appreciate the logo before sweep starts
        await new Promise((resolve) => setTimeout(resolve, 400));
        if (!isActive) return;
        
        setShowSweep(true);
        
        // Let the sweep run for a significant time
        await new Promise((resolve) => setTimeout(resolve, 12000)); 
        
        if (!isActive) return;
        
        // BUG 2 Fix: Smooth fade out instead of abrupt cut
        setShowSweep(false);
        // Wait for the fade-out animation duration (~1s transition in motion.div + buffer)
        await new Promise((resolve) => setTimeout(resolve, 1500));

        if (!isActive) return;
        // Fade out the logo/finished state before restarting
        setIsFinished(false);
        await new Promise((resolve) => setTimeout(resolve, 800));
      }
    };

    runAnimation();

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center space-y-8 w-full max-w-lg min-h-[400px] relative">
      {/* Radar Sweep Effect */}
      <AnimatePresence mode="wait">
        {showSweep && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-visible"
          >
            {/* Radar Grid Circles */}
            {[1, 2, 3].map((i) => (
              <div
                key={`grid-${i}`}
                className="absolute border border-blue-400/5 rounded-full"
                style={{
                  width: `${i * 400}px`,
                  height: `${i * 400}px`,
                }}
              />
            ))}

            {/* Crosshair lines */}
            <div className="absolute w-[1200px] h-[1px] bg-blue-400/5" />
            <div className="absolute w-[1px] h-[1200px] bg-blue-400/5" />

            {/* Multiple expanding pulses */}
            {[0, 1, 2].map((i) => (
              <motion.div
                key={`pulse-${i}`}
                initial={{ scale: 0.1, opacity: 0 }}
                animate={{ 
                  scale: [0.1, 8], 
                  opacity: [0, 0.15, 0] 
                }}
                transition={{ 
                  duration: 6, 
                  ease: "easeOut",
                  delay: i * 2,
                  repeat: Infinity,
                  repeatType: "loop"
                }}
                className="absolute w-40 h-40 border-[2px] border-blue-400/10 rounded-full"
              />
            ))}
            
            {/* The rotating radar beam - Driven by MotionValue for zero-lag performance */}
            <motion.div
              style={{ 
                rotate: radarAngleMV,
                background: "conic-gradient(from 0deg, rgba(59,130,246,0.2) 0deg, rgba(59,130,246,0.1) 20deg, transparent 90deg)"
              }}
              className="absolute w-[1200px] h-[1200px] rounded-full overflow-hidden"
            >
              {/* Leading edge line */}
              <div className="absolute top-1/2 left-1/2 w-1/2 h-[2px] bg-gradient-to-r from-blue-400/40 to-transparent origin-left -rotate-90" />
            </motion.div>

            {/* Realistic Radar Blips */}
            {blips.map((blip) => (
              <BlipController 
                key={blip.id} 
                blip={blip} 
                radarAngleMV={radarAngleMV} 
                onScanComplete={(id) => {
                  setBlips(prev => prev.map(b => {
                    if (b.id !== id) return b;
                    
                    // Generate new angle far enough from the current one
                    const currentAngle = radarAngleMV.get();
                    const newAngle = (currentAngle + 120 + Math.random() * 180) % 360;
                    
                    return {
                      ...b,
                      id: Math.random().toString(36).substr(2, 9),
                      angle: newAngle,
                      distance: 130 + Math.random() * 60, // Safe range (130-190px)
                      processName: LEGAL_PROCESSES[Math.floor(Math.random() * LEGAL_PROCESSES.length)],
                      lastScannedAt: 0
                    };
                  }));
                }}
              />
            ))}

            {/* Central static glow to ground the logo */}
            <motion.div 
              animate={{ opacity: [0.1, 0.4, 0.1] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute size-[400px] rounded-full bg-blue-500/[0.05] blur-[100px]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative h-40 flex items-center justify-center z-10">
        <AnimatePresence mode="wait">
          {!isFinished ? (
            <motion.h1
              key="text"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.4, ease: "easeIn" }}
              className="text-4xl md:text-6xl font-bold tracking-[0.25em] text-white font-mono"
            >
              {displayText}
              {!isScrambling && (
                <motion.span
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                  className="inline-block w-1 h-10 bg-white ml-2 align-middle"
                />
              )}
            </motion.h1>
          ) : (
            <motion.div
              key="logo"
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ 
                opacity: { duration: 0.5 },
                scale: { duration: 0.5 },
                y: { type: "spring", stiffness: 100, damping: 15 }
              }}
              className="flex flex-col items-center gap-6"
            >
              <div className="grid h-20 w-20 place-items-center rounded-2xl bg-white text-primary shadow-[0_0_40px_rgba(59,130,246,0.3)]">
                <svg
                  viewBox="0 0 24 24"
                  className="h-12 w-12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 3v9l6 3" />
                </svg>
              </div>
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-display font-bold tracking-tight text-white"
              >
                JusRadar
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// Controller handles the detection logic and state
const BlipController = ({ 
  blip, 
  radarAngleMV, 
  onScanComplete 
}: { 
  blip: BlipData; 
  radarAngleMV: MotionValue<number>; 
  onScanComplete: (id: string) => void;
}) => {
  const [isDetected, setIsDetected] = useState(false);
  const [hasBeenDetected, setHasBeenDetected] = useState(false);

  useAnimationFrame(() => {
    if (hasBeenDetected) return;

    const currentAngle = radarAngleMV.get();
    const diff = (currentAngle - blip.angle + 360) % 360;
    
    // Detect when the radar beam passes within a very tight range
    if (diff >= 0 && diff < 2.5) {
      setIsDetected(true);
      setHasBeenDetected(true);
      
      const timer = setTimeout(() => {
        setIsDetected(false);
        setTimeout(() => onScanComplete(blip.id), 2000);
      }, 5000);
    }
  });

  return (
    <AnimatePresence>
      {isDetected && (
        <RadarBlipVisual blip={blip} />
      )}
    </AnimatePresence>
  );
};

// Visual component is memoized and doesn't receive radarAngle, 
// ensuring animations are perfectly smooth and never re-rendered by the sweep
const RadarBlipVisual = memo(({ blip }: { blip: BlipData }) => {
  const angleRad = (blip.angle - 90) * (Math.PI / 180);
  const x = Math.cos(angleRad) * blip.distance;
  const y = Math.sin(angleRad) * blip.distance;
  
  // Rule: Posicionar o card para evitar cortes nas bordas
  // Se está na direita, card vai para a esquerda. Se na esquerda, card vai para a direita.
  const isOnRightSide = x > 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ 
        opacity: 1, 
        scale: 1
      }}
      exit={{ 
        opacity: 0, 
        scale: 0.9,
        transition: { duration: 0.8, ease: "easeIn" } 
      }}
      className="absolute flex flex-col items-center"
      style={{
        left: `calc(50% + ${x}px)`,
        top: `calc(50% + ${y}px)`,
        transform: 'translate(-50%, -50%)',
        zIndex: 50
      }}
    >
      <div className="relative w-3 h-3">
        <div className="absolute inset-0 bg-blue-400 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.6)] z-30" />
        <div 
          className="absolute inset-[-6px] border-2 border-blue-400/40 rounded-full animate-ping"
          style={{ animationDuration: '2s' }}
        />
      </div>
      
      <motion.div
        initial={{ opacity: 0, y: 5, x: isOnRightSide ? -20 : 20 }}
        animate={{ opacity: 1, y: 0, x: isOnRightSide ? -40 : 40 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="absolute whitespace-nowrap pointer-events-none top-[-20px]"
        style={{
          left: isOnRightSide ? 'auto' : '10px',
          right: isOnRightSide ? '10px' : 'auto',
          transform: `translateX(${isOnRightSide ? '0%' : '0%'})`
        }}
      >
        <div className="flex flex-col items-start bg-blue-950/90 backdrop-blur-xl border border-blue-400/30 rounded-lg px-3 py-2 shadow-2xl min-w-[120px]">
          <span className="text-[7px] uppercase tracking-[0.2em] text-blue-400/80 font-mono leading-none mb-1.5 font-bold">Detecção</span>
          <span className="text-[11px] font-bold text-white font-mono tracking-wider uppercase">
            {blip.processName}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
});