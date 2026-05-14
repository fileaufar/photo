"use client";

import { motion, AnimatePresence } from "framer-motion";

interface CountdownOverlayProps {
  count: number | null;
  shotNumber: number;
  totalShots: number;
}

export function CountdownOverlay({ count, shotNumber, totalShots }: CountdownOverlayProps) {
  return (
    <AnimatePresence mode="wait">
      {count !== null && (
        <>
          {/* Shot indicator - positioned at top */}
          <motion.div
            key="shot-indicator"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-20"
          >
            <div className="glass-card px-6 py-2 rounded-full">
              <span className="text-sm font-medium tracking-widest text-white/80">
                SHOT {shotNumber} / {totalShots}
              </span>
            </div>
          </motion.div>

          {/* Countdown number - centered, no background */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <AnimatePresence mode="wait">
              <motion.div
                key={count}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="relative"
              >
                <span 
                  className="text-[12rem] md:text-[16rem] font-semibold leading-none select-none"
                  style={{
                    color: "rgba(255, 255, 255, 0.9)",
                    textShadow: "0 0 40px rgba(0, 0, 0, 0.5), 0 0 80px rgba(0, 0, 0, 0.3)"
                  }}
                >
                  {count}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Instruction text - positioned at bottom */}
          <motion.p
            key="instruction"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.2 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/70 text-sm tracking-widest uppercase z-20"
            style={{ textShadow: "0 2px 10px rgba(0, 0, 0, 0.5)" }}
          >
            Get Ready
          </motion.p>
        </>
      )}
    </AnimatePresence>
  );
}
