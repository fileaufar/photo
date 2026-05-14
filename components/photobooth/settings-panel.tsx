"use client";

import { motion } from "framer-motion";
import { Timer, Zap, Palette, X, Grid } from "lucide-react";
import { Button } from "@/components/ui/button";

export type FilterType = "none" | "bw" | "sepia" | "vintage" | "cool" | "warm";

export const FILTERS: { id: FilterType; label: string; style: string }[] = [
  { id: "none", label: "Normal", style: "" },
  { id: "bw", label: "B&W", style: "grayscale(100%)" },
  { id: "sepia", label: "Sepia", style: "sepia(80%)" },
  { id: "vintage", label: "Vintage", style: "sepia(30%) contrast(110%) brightness(90%)" },
  { id: "cool", label: "Cool", style: "saturate(120%) hue-rotate(10deg)" },
  { id: "warm", label: "Warm", style: "saturate(110%) sepia(20%) brightness(105%)" },
];

export const COUNTDOWN_OPTIONS = [3, 5, 10];
export const PHOTO_COUNT_OPTIONS = [2, 3, 4];

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  countdown: number;
  onCountdownChange: (seconds: number) => void;
  flashEnabled: boolean;
  onFlashToggle: () => void;
  photoCount: number;
  onPhotoCountChange: (count: number) => void;
}

export function SettingsPanel({
  isOpen,
  onClose,
  filter,
  onFilterChange,
  countdown,
  onCountdownChange,
  flashEnabled,
  onFlashToggle,
  photoCount,
  onPhotoCountChange,
}: SettingsPanelProps) {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center p-4 md:items-center"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Panel */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md glass-card rounded-2xl p-6 space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium tracking-wider text-white">Settings</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-white/60 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Photo Count Selection */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white/70">
            <Grid className="w-4 h-4" />
            <span className="text-sm font-sans tracking-wider">Photo Count</span>
          </div>
          <div className="flex gap-2">
            {PHOTO_COUNT_OPTIONS.map((count) => (
              <button
                key={count}
                onClick={() => onPhotoCountChange(count)}
                className={`flex-1 px-4 py-3 rounded-lg text-sm font-sans tracking-wide transition-all ${
                  photoCount === count
                    ? "bg-white text-[#213B2A] font-medium"
                    : "bg-white/10 text-white/70 hover:bg-white/20"
                }`}
              >
                {count} Photos
              </button>
            ))}
          </div>
        </div>

        {/* Filter Selection */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white/70">
            <Palette className="w-4 h-4" />
            <span className="text-sm font-sans tracking-wider">Filter</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => onFilterChange(f.id)}
                className={`px-3 py-2 rounded-lg text-sm font-sans tracking-wide transition-all ${
                  filter === f.id
                    ? "bg-white text-[#213B2A] font-medium"
                    : "bg-white/10 text-white/70 hover:bg-white/20"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Countdown Selection */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white/70">
            <Timer className="w-4 h-4" />
            <span className="text-sm font-sans tracking-wider">Countdown</span>
          </div>
          <div className="flex gap-2">
            {COUNTDOWN_OPTIONS.map((seconds) => (
              <button
                key={seconds}
                onClick={() => onCountdownChange(seconds)}
                className={`flex-1 px-4 py-3 rounded-lg text-sm font-sans tracking-wide transition-all ${
                  countdown === seconds
                    ? "bg-white text-[#213B2A] font-medium"
                    : "bg-white/10 text-white/70 hover:bg-white/20"
                }`}
              >
                {seconds}s
              </button>
            ))}
          </div>
        </div>

        {/* Flash Toggle */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white/70">
            <Zap className="w-4 h-4" />
            <span className="text-sm font-sans tracking-wider">Flash</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => !flashEnabled && onFlashToggle()}
              className={`flex-1 px-4 py-3 rounded-lg text-sm font-sans tracking-wide transition-all ${
                flashEnabled
                  ? "bg-white text-[#213B2A] font-medium"
                  : "bg-white/10 text-white/70 hover:bg-white/20"
              }`}
            >
              On
            </button>
            <button
              onClick={() => flashEnabled && onFlashToggle()}
              className={`flex-1 px-4 py-3 rounded-lg text-sm font-sans tracking-wide transition-all ${
                !flashEnabled
                  ? "bg-white text-[#213B2A] font-medium"
                  : "bg-white/10 text-white/70 hover:bg-white/20"
              }`}
            >
              Off
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
