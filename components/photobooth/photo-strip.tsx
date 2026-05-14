"use client";

import { motion } from "framer-motion";
import { Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PhotoStripProps {
  photos: string[];
  onDownload: () => void;
  onRetake: () => void;
}

export function PhotoStrip({ photos, onDownload, onRetake }: PhotoStripProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="flex flex-col items-center gap-8 w-full max-w-md mx-auto px-4"
    >
      {/* Photo strip container */}
      <motion.div
        className="glass-card p-4 rounded-2xl w-full"
        initial={{ y: 50 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {/* Strip header */}
        <div className="text-center mb-4">
          <h2 className="text-sm tracking-[0.3em] text-white/50 uppercase mb-1 font-sans">Photobooth</h2>
          <p className="text-[10px] text-white/30 font-mono">
            {new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Photos grid - adapts to photo count */}
        <div className={`grid gap-2 ${
          photos.length === 2 ? "grid-cols-2" :
          photos.length === 3 ? "grid-cols-3" :
          "grid-cols-2"
        }`}>
          {photos.map((photo, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
              className={`relative overflow-hidden rounded-lg bg-black/20 ${
                photos.length === 3 ? "aspect-[3/4]" : "aspect-[4/3]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo}
                alt={`Photo ${index + 1}`}
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* Photo number badge */}
              <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <span className="text-[10px] font-medium text-white">{index + 1}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Strip footer */}
        <div className="flex justify-center gap-2 mt-4">
          {[...Array(photos.length)].map((_, i) => (
            <div key={i} className="w-2 h-2 rounded-full bg-white/20" />
          ))}
        </div>
      </motion.div>

      {/* Action buttons */}
      <motion.div
        className="flex gap-4 w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <Button
          onClick={onRetake}
          variant="outline"
          className="flex-1 h-14 gap-2 bg-white/5 border-white/20 hover:bg-white/10 text-white rounded-xl"
        >
          <RefreshCw className="w-4 h-4" />
          <span className="text-sm tracking-wider font-sans">Retake</span>
        </Button>
        
        <Button
          onClick={onDownload}
          className="flex-1 h-14 gap-2 bg-white text-[#213B2A] hover:bg-white/90 rounded-xl"
        >
          <Download className="w-4 h-4" />
          <span className="text-sm tracking-wider font-sans font-medium">Download</span>
        </Button>
      </motion.div>
    </motion.div>
  );
}
