"use client";

import { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from "react";
import type { FilterType } from "./settings-panel";
import { FILTERS } from "./settings-panel";

export interface CameraViewRef {
  capturePhoto: () => string | null;
}

interface CameraViewProps {
  onCameraReady?: () => void;
  onCameraError?: (error: string) => void;
  filter?: FilterType;
}

export const CameraView = forwardRef<CameraViewRef, CameraViewProps>(
  function CameraView({ onCameraReady, onCameraError, filter = "none" }, ref) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const startCamera = useCallback(async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
          onCameraReady?.();
        }
      } catch {
        onCameraError?.("Unable to access camera. Please allow camera permissions.");
      }
    }, [onCameraReady, onCameraError]);

    const capturePhoto = useCallback((): string | null => {
      if (!videoRef.current || !canvasRef.current) return null;
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      
      if (!ctx) return null;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Mirror the image horizontally
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      
      // Apply filter
      const filterStyle = FILTERS.find(f => f.id === filter)?.style || "";
      ctx.filter = filterStyle || "none";
      
      ctx.drawImage(video, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.filter = "none";
      
      return canvas.toDataURL("image/jpeg", 0.95);
    }, [filter]);

    useImperativeHandle(ref, () => ({
      capturePhoto,
    }));

    useEffect(() => {
      startCamera();
      
      return () => {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
        }
      };
    }, [startCamera]);

    const filterStyle = FILTERS.find(f => f.id === filter)?.style || "";

    return (
      <div className="relative w-full h-full overflow-hidden rounded-2xl">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover scale-x-[-1]"
          style={{ filter: filterStyle || "none" }}
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }
);
