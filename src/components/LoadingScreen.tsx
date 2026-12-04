import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const LoadingScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "reveal">("loading");

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setPhase("reveal");
          setTimeout(onComplete, 800);
          return 100;
        }
        return p + Math.random() * 15 + 5;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== "reveal" || progress < 100 ? null : null}
      <motion.div
        key="loader"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        className="fixed inset-0 z-[200] bg-background flex flex-col items-center justify-center"
      >
        <div className="absolute inset-0 noise-bg" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 flex flex-col items-center"
        >
          <motion.span
            className="text-xs tracking-[0.5em] uppercase text-muted-foreground mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Pro Realtors
          </motion.span>

          <div className="w-48 h-[1px] bg-border/30 relative overflow-hidden rounded-full">
            <motion.div
              className="absolute inset-y-0 left-0 gold-gradient"
              style={{ width: `${Math.min(progress, 100)}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>

          <motion.span
            className="text-xs text-muted-foreground mt-4 tabular-nums"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ delay: 0.3 }}
          >
            {Math.min(Math.floor(progress), 100)}%
          </motion.span>
        </motion.div>

        {/* Ambient orbs */}
        <div className="ambient-glow-gold w-[400px] h-[400px] -top-20 -right-20" />
        <div className="ambient-glow-blue w-[300px] h-[300px] -bottom-10 -left-10" />
      </motion.div>
    </AnimatePresence>
  );
};

export default LoadingScreen;
