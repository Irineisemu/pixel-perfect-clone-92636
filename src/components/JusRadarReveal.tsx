import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const JUSRADAR = "JUSRADAR";
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";

export const JusRadarReveal = () => {
  const [displayText, setDisplayText] = useState("");
  const [isScrambling, setIsScrambling] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [showSweep, setShowSweep] = useState(false);

  useEffect(() => {
    let isActive = true;

    const runAnimation = async () => {
      while (isActive) {
        // Step 1: Reveal Text
        setIsFinished(false);
        setIsScrambling(false);
        setShowSweep(false);
        setDisplayText("");
        // Small delay to ensure exit animation finishes
        await new Promise((resolve) => setTimeout(resolve, 800));

        if (!isActive) return;

        // Phase 1: Typing JUSRADAR
        for (let i = 0; i <= JUSRADAR.length; i++) {
          if (!isActive) return;
          setDisplayText(JUSRADAR.slice(0, i));
          await new Promise((resolve) => setTimeout(resolve, 800 / JUSRADAR.length)); // Smooth typing speed
        }

        // Delay before scrambling
        if (!isActive) return;
        await new Promise((resolve) => setTimeout(resolve, 600));
        setIsScrambling(true);

        // Phase 2: Scrambling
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
                  if (iterations > i * 3 + 20) return JUSRADAR[i];
                  return CHARS[Math.floor(Math.random() * CHARS.length)];
                })
                .join("")
            );

            iterations++;

            if (iterations > JUSRADAR.length * 3 + 30) {
              clearInterval(interval);
              setTimeout(resolve, 400);
            }
          }, 40);
        });

        await scramblePromise;
        if (!isActive) return;

        // Phase 3: Reveal Logo
        setIsFinished(true);
        
        // Phase 3.5: Trigger Sweep after a short delay
        await new Promise((resolve) => setTimeout(resolve, 300));
        setShowSweep(true);
        await new Promise((resolve) => setTimeout(resolve, 3000)); // Keep sweep active for a bit
        setShowSweep(false);

        // Phase 4: Wait and Loop
        await new Promise((resolve) => setTimeout(resolve, 1700)); // Wait for total of 5s roughly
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
      <AnimatePresence>
        {showSweep && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-visible">
            {/* Multiple expanding pulses */}
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ 
                  scale: [0.5, 6], 
                  opacity: [0, 0.4, 0] 
                }}
                transition={{ 
                  duration: 3, 
                  ease: "easeOut",
                  delay: i * 0.4,
                  repeat: Infinity
                }}
                className="absolute w-64 h-64 border-[0.5px] border-white/30 rounded-full"
              />
            ))}
            
            {/* The rotating radar beam - very large to cover background */}
            <motion.div
              initial={{ opacity: 0, rotate: 0 }}
              animate={{ 
                opacity: [0, 0.6, 0.6, 0],
                rotate: 360 
              }}
              transition={{ 
                duration: 2.5, 
                ease: "linear",
                repeat: Infinity
              }}
              style={{
                background: "conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,0.15) 360deg)"
              }}
              className="absolute w-[2000px] h-[2000px] rounded-full"
            />

            {/* Scanning line moving down */}
            <motion.div
              initial={{ y: -500, opacity: 0 }}
              animate={{ 
                y: [ -500, 500],
                opacity: [0, 0.5, 0]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "linear"
              }}
              className="absolute w-[3000px] h-[1px] bg-white/20 blur-[2px]"
            />
          </div>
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
              <div className="grid h-20 w-20 place-items-center rounded-2xl bg-white text-primary shadow-[0_0_50px_rgba(255,255,255,0.25)]">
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