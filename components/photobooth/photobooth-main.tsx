"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Sparkles, Settings } from "lucide-react";
import { CameraView, CameraViewRef } from "./camera-view";
import { CountdownOverlay } from "./countdown-overlay";
import { ShutterFlash } from "./shutter-flash";
import { PhotoStrip } from "./photo-strip";
import { SettingsPanel, FilterType, PHOTO_COUNT_OPTIONS } from "./settings-panel";
import { Button } from "@/components/ui/button";

const DELAY_BETWEEN_SHOTS = 500;

type BoothState = "idle" | "countdown" | "capturing" | "result";

export function PhotoboothMain() {
  const [state, setState] = useState<BoothState>("idle");
  const [photos, setPhotos] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [currentShot, setCurrentShot] = useState(0);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  // Settings state
  const [showSettings, setShowSettings] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("none");
  const [countdownSeconds, setCountdownSeconds] = useState(3);
  const [flashEnabled, setFlashEnabled] = useState(true);
  const [photoCount, setPhotoCount] = useState(4);
  
  const cameraRef = useRef<CameraViewRef>(null);

  const triggerFlash = useCallback(() => {
    if (!flashEnabled) return;
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 150);
  }, [flashEnabled]);

  const captureSequence = useCallback(async () => {
    const capturedPhotos: string[] = [];
    
    for (let shot = 1; shot <= photoCount; shot++) {
      setCurrentShot(shot);
      setState("countdown");
      
      // Countdown
      for (let i = countdownSeconds; i >= 1; i--) {
        setCountdown(i);
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
      
      setCountdown(null);
      setState("capturing");
      
      // Flash and capture
      triggerFlash();
      await new Promise((resolve) => setTimeout(resolve, 100));
      
      const photo = cameraRef.current?.capturePhoto();
      if (photo) {
        capturedPhotos.push(photo);
      }
      
      // Delay between shots
      if (shot < photoCount) {
        await new Promise((resolve) => setTimeout(resolve, DELAY_BETWEEN_SHOTS));
      }
    }
    
    setPhotos(capturedPhotos);
    setState("result");
  }, [triggerFlash, countdownSeconds, photoCount]);

  const handleStart = useCallback(() => {
    if (!isCameraReady) return;
    setPhotos([]);
    setCurrentShot(0);
    captureSequence();
  }, [isCameraReady, captureSequence]);

  const handleRetake = useCallback(() => {
    setPhotos([]);
    setCurrentShot(0);
    setState("idle");
  }, []);

  const handleDownload = useCallback(() => {
    if (photos.length === 0) return;
    
    // Create canvas for photo strip
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    const padding = 20;
    const gap = 10;
    const headerHeight = 60;
    
    let photoWidth: number;
    let photoHeight: number;
    let cols: number;
    let rows: number;
    
    // Layout based on photo count
    if (photos.length === 2) {
      photoWidth = 400;
      photoHeight = 300;
      cols = 2;
      rows = 1;
    } else if (photos.length === 3) {
      photoWidth = 250;
      photoHeight = 333;
      cols = 3;
      rows = 1;
    } else {
      photoWidth = 400;
      photoHeight = 300;
      cols = 2;
      rows = 2;
    }
    
    canvas.width = (photoWidth * cols) + (padding * 2) + (gap * (cols - 1));
    canvas.height = (photoHeight * rows) + (padding * 2) + (gap * (rows - 1)) + headerHeight;
    
    // Background
    ctx.fillStyle = "#213B2A";
    ctx.roundRect(0, 0, canvas.width, canvas.height, 16);
    ctx.fill();
    
    // Header text
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.font = "600 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PHOTOBOOTH", canvas.width / 2, 30);
    
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    ctx.font = "10px monospace";
    ctx.fillText(
      new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      canvas.width / 2,
      45
    );
    
    // Calculate positions based on layout
    const positions: number[][] = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (positions.length < photos.length) {
          positions.push([
            padding + col * (photoWidth + gap),
            headerHeight + row * (photoHeight + gap)
          ]);
        }
      }
    }
    
    const loadedImages = photos.map((src) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.src = src;
      return img;
    });
    
    Promise.all(
      loadedImages.map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete) resolve();
            else img.onload = () => resolve();
          })
      )
    ).then(() => {
      loadedImages.forEach((img, index) => {
        const [x, y] = positions[index];
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y, photoWidth, photoHeight, 8);
        ctx.clip();
        ctx.drawImage(img, x, y, photoWidth, photoHeight);
        ctx.restore();
      });
      
      // Download
      const link = document.createElement("a");
      link.download = `photobooth-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    });
  }, [photos]);

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Grain overlay */}
      <div className="grain-overlay" />
      
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 p-6 md:p-8"
      >
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          <div className="w-10" />
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-white/60" />
            <h1 className="text-lg md:text-xl tracking-[0.3em] text-white/80 font-medium uppercase">
              Photobooth
            </h1>
            <Sparkles className="w-5 h-5 text-white/60" />
          </div>
          {/* Settings button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSettings(true)}
            disabled={state !== "idle" && state !== "result"}
            className="text-white/60 hover:text-white hover:bg-white/10 disabled:opacity-30"
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </motion.header>

      {/* Main content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pb-8">
        <AnimatePresence mode="wait">
          {state === "result" && photos.length > 0 ? (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <PhotoStrip
                photos={photos}
                onDownload={handleDownload}
                onRetake={handleRetake}
              />
            </motion.div>
          ) : (
            <motion.div
              key="camera"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-3xl"
            >
              {/* Camera container */}
              <div className="relative aspect-[4/3] md:aspect-video w-full glass-card rounded-2xl overflow-hidden">
                {cameraError ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                    <Camera className="w-12 h-12 text-white/40 mb-4" />
                    <p className="text-white/60 text-sm">{cameraError}</p>
                  </div>
                ) : (
                  <>
                    <CameraView
                      ref={cameraRef}
                      filter={selectedFilter}
                      onCameraReady={() => setIsCameraReady(true)}
                      onCameraError={(err) => setCameraError(err)}
                    />
                    <CountdownOverlay
                      count={countdown}
                      shotNumber={currentShot}
                      totalShots={photoCount}
                    />
                    <ShutterFlash isFlashing={isFlashing} />
                  </>
                )}
                
                {/* Corner decorations */}
                <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-white/30 rounded-tl-lg" />
                <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-white/30 rounded-tr-lg" />
                <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-white/30 rounded-bl-lg" />
                <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-white/30 rounded-br-lg" />
              </div>

              {/* Start button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-8 flex justify-center"
              >
                <Button
                  onClick={handleStart}
                  disabled={!isCameraReady || state !== "idle"}
                  className="h-16 px-12 gap-3 bg-white text-[#213B2A] hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed rounded-full text-base font-sans font-medium tracking-wider transition-all duration-300 hover:scale-105"
                >
                  <Camera className="w-5 h-5" />
                  {state === "idle" ? "Start Session" : "Capturing..."}
                </Button>
              </motion.div>

              {/* Info text */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-center text-white/40 text-xs mt-4 tracking-wider"
              >
                {photoCount} photos • {countdownSeconds}s countdown each
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="relative z-10 p-6 text-center"
      >
        <p className="text-xs text-white/30 tracking-widest uppercase">
          Premium Cinematic Experience
        </p>
      </motion.footer>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <SettingsPanel
            isOpen={showSettings}
            onClose={() => setShowSettings(false)}
            filter={selectedFilter}
            onFilterChange={setSelectedFilter}
            countdown={countdownSeconds}
            onCountdownChange={setCountdownSeconds}
            flashEnabled={flashEnabled}
            onFlashToggle={() => setFlashEnabled(!flashEnabled)}
            photoCount={photoCount}
            onPhotoCountChange={setPhotoCount}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
