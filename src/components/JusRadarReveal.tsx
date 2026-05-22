import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence, useAnimationFrame } from "framer-motion";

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
  "Cobrança Judiciária"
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
  const [radarAngle, setRadarAngle] = useState(0);
  
  // Use useAnimationFrame to update radar angle
  useAnimationFrame((time) => {
    if (showSweep) {
      // 360 degrees in 5 seconds (5000ms)
      const angle = (time / 5000 * 360) % 360;
      setRadarAngle(angle);
    }
  });

  useEffect(() => {
    if (showSweep) {
      // Start with 2 blips at different angles to keep it "clean"
      const initialBlips = [...Array(2)].map((_, i) => ({
        id: Math.random().toString(36).substr(2, 9),
        angle: (i * 180) + Math.random() * 90,
        distance: 250 + Math.random() * 180,
        processName: LEGAL_PROCESSES[i % LEGAL_PROCESSES.length],
        lastScannedAt: 0
      }));
      setBlips(initialBlips);
    } else {
      setBlips([]);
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
            exit={{ opacity: 0, filter: "blur(20px)" }}
            transition={{ duration: 2, ease: "easeInOut" }}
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
            
            {/* The rotating radar beam - Driven by CSS animation for maximum smoothness */}
            <motion.div
              initial={{ rotate: 0 }}
              animate={{ rotate: 360 }}
              transition={{ 
                duration: 5, 
                ease: "linear",
                repeat: Infinity
              }}
              className="absolute w-[1200px] h-[1200px] rounded-full overflow-hidden"
              style={{
                background: "conic-gradient(from 0deg, rgba(59,130,246,0.2) 0deg, rgba(59,130,246,0.1) 20deg, transparent 90deg)"
              }}
            >
              {/* Leading edge line */}
              <div className="absolute top-1/2 left-1/2 w-1/2 h-[2px] bg-gradient-to-r from-blue-400/40 to-transparent origin-left" />
            </motion.div>

            {/* Realistic Radar Blips */}
            {blips.map((blip) => (
              <RadarBlip 
                key={blip.id} 
                blip={blip} 
                radarAngle={radarAngle} 
                onScanComplete={(id) => {
                  setBlips(prev => prev.map(b => {
                    if (b.id !== id) return b;
                    
                    // Place the new blip at an angle that is BEHIND the current sweep
                    // so it won't be revealed until the next rotation.
                    // If radar is at 100, we place it at 90 (or 100 - 30 - random(200))
                    const newAngle = (radarAngle - 40 - Math.random() * 200 + 360) % 360;
                    
                    return {
                      ...b,
                      id: Math.random().toString(36).substr(2, 9),
                      angle: newAngle,
                      distance: 250 + Math.random() * 180,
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
              exit={{ opacity: 0, y: -20, filter: "blur(12px)", scale: 0.9 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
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
              exit={{ opacity: 0, scale: 0.8, y: -30, filter: "blur(15px)" }}
              transition={{ 
                opacity: { duration: 0.6 },
                scale: { duration: 0.6 },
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

const RadarBlip = ({ 
  blip, 
  radarAngle, 
  onScanComplete 
}: { 
  blip: BlipData; 
  radarAngle: number; 
  onScanComplete: (id: string) => void;
}) => {
  const [isDetected, setIsDetected] = useState(false);
  const [hasBeenDetected, setHasBeenDetected] = useState(false);

  useEffect(() => {
    // Check if radar sweep is passing over this blip's angle
    // conic-gradient is clockwise.
    // The sweep leading edge is at radarAngle.
    // We check if the radarAngle just passed the blip angle.
    const diff = (radarAngle - blip.angle + 360) % 360;
    
    // If the sweep leading edge (radarAngle) is within 15 degrees after the blip angle
    if (diff > 0 && diff < 15 && !isDetected && !hasBeenDetected) {
      setIsDetected(true);
      setHasBeenDetected(true);
      
      // Keep it visible for 4 seconds then trigger removal/repositioning
      setTimeout(() => {
        setIsDetected(false);
        // Give it some time to fade out before informing parent
        setTimeout(() => onScanComplete(blip.id), 1100);
      }, 4000);
    }
  }, [radarAngle, blip.angle, isDetected, hasBeenDetected, blip.id, onScanComplete]);

  return (
    <AnimatePresence>
      {isDetected && (
        <motion.div
          initial={{ opacity: 0, scale: 0, filter: "blur(10px)" }}
          animate={{ 
            opacity: 1, 
            scale: 1, 
            filter: "blur(0px)" 
          }}
          exit={{ 
            opacity: 0, 
            scale: 0.8, 
            filter: "blur(10px)",
            transition: { duration: 1 } 
          }}
          className="absolute flex flex-col items-center gap-2"
          style={{
            left: `calc(50% + ${Math.cos(blip.angle * (Math.PI / 180)) * blip.distance}px)`,
            top: `calc(50% + ${Math.sin(blip.angle * (Math.PI / 180)) * blip.distance}px)`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          {/* The actual dot/ping */}
          <div className="relative w-2.5 h-2.5">
            <div className="absolute inset-0 bg-blue-400 rounded-full shadow-[0_0_15px_rgba(59,130,246,1)] z-30" />
            <motion.div 
              animate={{ scale: [1, 3], opacity: [0.8, 0] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="absolute inset-0 bg-blue-400/60 rounded-full" 
            />
          </div>
          
          {/* The label */}
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="whitespace-nowrap pointer-events-none"
          >
            <div className="flex flex-col items-start bg-blue-500/10 backdrop-blur-md border border-blue-400/20 rounded px-2 py-1 shadow-lg">
              <span className="text-[8px] uppercase tracking-widest text-blue-400/60 font-mono leading-none mb-1">Processo Detectado</span>
              <span className="text-[10px] font-bold text-blue-100 font-mono tracking-wide uppercase">
                {blip.processName}
              </span>
            </div>
            <div className="w-[1px] h-3 bg-gradient-to-t from-blue-400/40 to-transparent mx-auto mt-[-4px]" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};