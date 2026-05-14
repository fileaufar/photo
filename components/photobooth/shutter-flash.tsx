"use client";

import { motion, AnimatePresence } from "framer-motion";

interface ShutterFlashProps {
  isFlashing: boolean;
}

export function ShutterFlash({ isFlashing }: ShutterFlashProps) {
  return (
    <AnimatePresence>
      {isFlashing && (
        <motion.div
          key="flash"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="absolute inset-0 bg-white z-30 pointer-events-none"
        />
      )}
    </AnimatePresence>
  );
}
