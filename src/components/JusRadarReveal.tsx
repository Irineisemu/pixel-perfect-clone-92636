import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const JUSRADAR = "JUSRADAR";
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";

export const JusRadarReveal = () => {
  const [displayText, setDisplayText] = useState("");
  const [isScrambling, setIsScrambling] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout;

    // Phase 1: Typing JUSRADAR
    const type = async () => {
      for (let i = 0; i <= JUSRADAR.length; i++) {
        setDisplayText(JUSRADAR.slice(0, i));
        await new Promise((resolve) => setTimeout(resolve, 150));
      }
      
      // Delay before scrambling
      await new Promise((resolve) => setTimeout(resolve, 500));
      setIsScrambling(true);
    };

    type();

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!isScrambling || isFinished) return;

    let iterations = 0;
    const interval = setInterval(() => {
      setDisplayText((prev) =>
        prev
          .split("")
          .map((_, i) => {
            if (iterations > i * 4 + 10) return JUSRADAR[i];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          })
          .join("")
      );

      iterations++;

      if (iterations > JUSRADAR.length * 4 + 20) {
        clearInterval(interval);
        setTimeout(() => setIsFinished(true), 500);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [isScrambling, isFinished]);

  return (
    <div className="flex flex-col items-center justify-center space-y-8">
      <div className="relative h-24 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {!isFinished ? (
            <motion.h1
              key="text"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }}
              className="text-5xl md:text-7xl font-bold tracking-[0.2em] text-white font-mono"
            >
              {displayText}
              {!isScrambling && (
                <motion.span
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                  className="inline-block w-1 h-12 bg-white ml-2 align-middle"
                />
              )}
            </motion.h1>
          ) : (
            <motion.div
              key="logo"
              initial={{ opacity: 0, scale: 0.5, rotate: -20 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="flex flex-col items-center gap-6"
            >
              <div className="grid h-24 w-24 place-items-center rounded-2xl bg-white text-primary shadow-2xl">
                <svg
                  viewBox="0 0 24 24"
                  className="h-14 w-14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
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
                transition={{ delay: 0.2 }}
                className="text-4xl font-display font-bold tracking-tight text-white"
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
