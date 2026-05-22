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
  const [currentScene, setCurrentScene] = useState<'typing' | 'scrambling' | 'logo' | 'radar'>('typing');
  const [blips, setBlips] = useState<BlipData[]>([]);
  const radarAngleMV = useMotionValue(0);
  const isActiveRef = useRef(true);

  // Constants for timing
  const SCRAMBLE_DURATION = 2500;
  const RADAR_DURATION = 12000;
  const TYPING_SPEED = 120;

  // Perfect rotation sync via useAnimationFrame
  useAnimationFrame((time) => {
    // 360 degrees in 5 seconds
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
        
        // Check boundaries for the card
        const rad = (angle - 90) * (Math.PI / 180);
        const x = Math.cos(rad) * distance;
        const y = Math.sin(rad) * distance;
        
        const cardW = 160;
        const cardH = 60;
        const margin = 16;
        const boundsX = 240 - margin;
        const boundsY = 200 - margin;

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
    isActiveRef.current = true;

    const runLoop = async () => {
      while (isActiveRef.current) {
        // Scene 1: Typing
        setCurrentScene('typing');
        setDisplayText("");
        for (let i = 0; i <= JUSRADAR.length; i++) {
          if (!isActiveRef.current) return;
          setDisplayText(JUSRADAR.slice(0, i));
          await new Promise(r => setTimeout(r, TYPING_SPEED));
        }
        await new Promise(r => setTimeout(r, 800));

        // Scene 2: Scrambling (Replaces setInterval with controlled loop)
        if (!isActiveRef.current) return;
        setCurrentScene('scrambling');
        const scrambleStart = performance.now();
        while (performance.now() - scrambleStart < SCRAMBLE_DURATION) {
          if (!isActiveRef.current) return;
          const elapsed = performance.now() - scrambleStart;
          const progress = elapsed / SCRAMBLE_DURATION;
          
          setDisplayText(JUSRADAR.split("").map((char, i) => {
            if (progress > (i / JUSRADAR.length)) return JUSRADAR[i];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          }).join(""));
          
          await new Promise(r => requestAnimationFrame(r));
        }
        setDisplayText(JUSRADAR);
        await new Promise(r => setTimeout(r, 400));

        // Scene 3: Logo Reveal
        if (!isActiveRef.current) return;
        setCurrentScene('logo');
        await new Promise(r => setTimeout(r, 600));

        // Scene 4: Radar Sweep
        if (!isActiveRef.current) return;
        setBlips(generateBlips());
        setCurrentScene('radar');
        await new Promise(r => setTimeout(r, RADAR_DURATION));

        // Smooth Exit from Radar
        if (!isActiveRef.current) return;
        setCurrentScene('logo'); // Trigger exit fade
        await new Promise(r => setTimeout(r, 1500));
        
        // Reset cycle
        setDisplayText("");
      }
    };

    runLoop();
    return () => { isActiveRef.current = false; };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center space-y-8 w-full max-w-lg min-h-[400px] relative">
      <AnimatePresence mode="wait">
        {currentScene === 'radar' && (
          <motion.div 
            key="radar-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-visible"
          >
            {[1, 2, 3].map((i) => (
              <div
                key={`grid-${i}`}
                className="absolute border border-blue-400/5 rounded-full"
                style={{ width: `${i * 400}px`, height: `${i * 400}px` }}
              />
            ))}

            <div className="absolute w-[1200px] h-[1px] bg-blue-400/5" />
            <div className="absolute w-[1px] h-[1200px] bg-blue-400/5" />

            <motion.div
              style={{ 
                rotate: radarAngleMV,
                background: "conic-gradient(from 0deg, rgba(59,130,246,0.2) 0deg, rgba(59,130,246,0.1) 20deg, transparent 90deg)"
              }}
              className="absolute size-[1200px] rounded-full overflow-hidden"
            >
              <div className="absolute top-1/2 left-1/2 w-1/2 h-[2px] bg-gradient-to-r from-blue-400/40 to-transparent origin-left -rotate-90" />
            </motion.div>

            {blips.map((blip) => (
              <BlipController 
                key={blip.id} 
                blip={blip} 
                radarAngleMV={radarAngleMV} 
              />
            ))}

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
          {(currentScene === 'typing' || currentScene === 'scrambling') ? (
            <motion.h1
              key="typing-text"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="text-4xl md:text-6xl font-bold tracking-[0.25em] text-white font-mono"
            >
              {displayText}
              {currentScene === 'typing' && (
                <motion.span
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                  className="inline-block w-1 h-10 bg-white ml-2 align-middle"
                />
              )}
            </motion.h1>
          ) : (
            <motion.div
              key="logo-reveal"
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
                <svg viewBox="0 0 24 24" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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

const BlipController = ({ blip, radarAngleMV }: { blip: BlipData; radarAngleMV: MotionValue<number> }) => {
  const [isDetected, setIsDetected] = useState(false);
  const [hasBeenDetected, setHasBeenDetected] = useState(false);

  useAnimationFrame(() => {
    if (hasBeenDetected) return;
    const currentAngle = radarAngleMV.get();
    const diff = (currentAngle - blip.angle + 360) % 360;
    if (diff >= 0 && diff < 2.5) {
      setIsDetected(true);
      setHasBeenDetected(true);
      setTimeout(() => setIsDetected(false), 5000);
    }
  });

  return (
    <AnimatePresence>
      {isDetected && <RadarBlipVisual blip={blip} />}
    </AnimatePresence>
  );
};

const RadarBlipVisual = memo(({ blip }: { blip: BlipData }) => {
  const angleRad = (blip.angle - 90) * (Math.PI / 180);
  const x = Math.cos(angleRad) * blip.distance;
  const y = Math.sin(angleRad) * blip.distance;
  const isOnRightSide = x > 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.8 } }}
      className="absolute flex flex-col items-center"
      style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)`, transform: 'translate(-50%, -50%)', zIndex: 50 }}
    >
      <div className="relative w-3 h-3">
        <div className="absolute inset-0 bg-blue-400 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.6)] z-30" />
        <div className="absolute inset-[-6px] border-2 border-blue-400/40 rounded-full animate-ping" style={{ animationDuration: '2s' }} />
      </div>
      
      <motion.div
        initial={{ opacity: 0, x: isOnRightSide ? -20 : 20 }}
        animate={{ opacity: 1, x: isOnRightSide ? -40 : 40 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="absolute whitespace-nowrap pointer-events-none top-[-20px]"
        style={{ left: isOnRightSide ? 'auto' : '10px', right: isOnRightSide ? '10px' : 'auto' }}
      >
        <div className="flex flex-col items-start bg-blue-950/90 backdrop-blur-xl border border-blue-400/30 rounded-lg px-3 py-2 shadow-2xl min-w-[120px]">
          <span className="text-[7px] uppercase tracking-[0.2em] text-blue-400/80 font-mono leading-none mb-1.5 font-bold">Detecção</span>
          <span className="text-[11px] font-bold text-white font-mono tracking-wider uppercase">{blip.processName}</span>
        </div>
      </motion.div>
    </motion.div>
  );
});