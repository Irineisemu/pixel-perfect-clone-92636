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
  quadrant: number;
}

export const JusRadarReveal = () => {
  const [displayText, setDisplayText] = useState("");
  const [isScrambling, setIsScrambling] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [showSweep, setShowSweep] = useState(false);
  const [blips, setBlips] = useState<BlipData[]>([]);
  const radarAngleMV = useMotionValue(0);
  const startTimeRef = useRef<number | null>(null);
  
  // Use useAnimationFrame to update radar angle for perfect sync
  useAnimationFrame((time) => {
    if (startTimeRef.current !== null) {
      const elapsed = time - startTimeRef.current;
      // 360 degrees in 5 seconds (5000ms)
      const angle = (elapsed / 5000 * 360) % 360;
      radarAngleMV.set(angle);
    } else if (showSweep) {
      startTimeRef.current = time;
    }
  });

  useEffect(() => {
    if (showSweep) {
      // Start with 4 blips — one per quadrant for guaranteed spread
      const initialBlips = [...Array(4)].map((_, i) => ({
        id: Math.random().toString(36).substr(2, 9),
        quadrant: i,
        // Enforce wider spacing: use 90 degrees per quadrant, but restrict to middle 60 degrees to avoid axes
        // Each blip lives in its own 90° quadrant, with margin from axes
        angle: i * 90 + 15 + Math.random() * 60,
        // Minimum distance increased to 175 to clear the central logo and text
        distance: 175 + Math.random() * 75,
        processName: LEGAL_PROCESSES[Math.floor(Math.random() * LEGAL_PROCESSES.length)],
        lastScannedAt: 0
      }));
      setBlips(initialBlips);
    }
    // We don't clear blips here so they can fade out smoothly via AnimatePresence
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
        startTimeRef.current = null;
        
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
        setShowSweep(false);

        // Transition out of logo reveal phase
        await new Promise((resolve) => setTimeout(resolve, 3000));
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
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-visible will-change-[opacity,transform]"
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
                    // Re-spawn within the SAME quadrant with wider variation
                    const newAngle = b.quadrant * 90 + 15 + Math.random() * 60;

                    return {
                      ...b,
                      id: Math.random().toString(36).substr(2, 9),
                      angle: newAngle,
                      distance: 175 + Math.random() * 75,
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
    
    // Detect when the radar beam has just passed the blip angle
    // currentAngle is the leading edge. diff > 0 means leading edge has passed the blip.
    if (diff >= 2 && diff < 15) {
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
  const xOffset = Math.cos(angleRad) * blip.distance;
  const yOffset = Math.sin(angleRad) * blip.distance;
  
  // Decide if card should be on the left or right of the dot to avoid edge cutting
  const isRightSide = xOffset > 0;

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
      className="absolute flex flex-col items-center pointer-events-none"
      style={{
        left: `calc(50% + ${xOffset}px)`,
        top: `calc(50% + ${yOffset}px)`,
        transform: 'translate(-50%, -50%)',
        zIndex: 30
      }}
    >
      {/* The Dot */}
      <div className="relative w-3 h-3">
        <div className="absolute inset-0 bg-blue-400 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.6)] z-30" />
        <div 
          className="absolute inset-[-6px] border-2 border-blue-400/40 rounded-full animate-ping"
          style={{ animationDuration: '2s' }}
        />
        {/* Needle growing UP from the dot */}
        <motion.div
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.35, ease: "easeOut" }}
          className="absolute left-1/2 bottom-full w-[1px] h-[14px] bg-gradient-to-t from-blue-400 to-blue-400/40"
          style={{ transformOrigin: 'bottom center', transform: `translateX(-50%) rotate(${isRightSide ? '-15deg' : '15deg'})` }}
        />
      </div>
      
      {/* The Card */}
      <motion.div
        initial={{ opacity: 0, y: 5, x: isRightSide ? -10 : 10 }}
        animate={{ opacity: 1, y: 0, x: isRightSide ? -22 : 22 }}
        transition={{ delay: 0.35, duration: 0.4 }}
        className="absolute bottom-5 whitespace-nowrap"
      >
        <div className="flex flex-col items-start bg-blue-950/80 backdrop-blur-xl border border-blue-400/30 rounded-lg px-3 py-2 shadow-2xl">
          <span className="text-[7px] uppercase tracking-[0.2em] text-blue-400/80 font-mono leading-none mb-1.5 font-bold">processo encontrado</span>
          <span className="text-[11px] font-bold text-white font-mono tracking-wider uppercase">
            {blip.processName}
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
});