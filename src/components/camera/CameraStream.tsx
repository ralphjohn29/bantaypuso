"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface CameraStreamProps {
  onFrame?: (imageData: string) => void;
  onCapture?: (imageData: string) => void;
  captureTrigger?: number; // Increment to trigger capture
  facingMode?: "user" | "environment";
  showOverlay?: boolean;
  className?: string;
}

export function CameraStream({
  onFrame,
  onCapture,
  captureTrigger = 0,
  facingMode = "environment",
  showOverlay = true,
  className,
}: CameraStreamProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [_hasPermission, setHasPermission] = useState<boolean | null>(null);

  // Start camera stream
  const startCamera = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setHasPermission(true);
      setIsLoading(false);
    } catch (err) {
      console.error("Camera error:", err);
      setIsLoading(false);

      if (err instanceof Error) {
        if (err.name === "NotAllowedError") {
          setError("Camera permission denied. Please allow camera access.");
          setHasPermission(false);
        } else if (err.name === "NotFoundError") {
          setError("No camera found on this device.");
        } else {
          setError(`Camera error: ${err.message}`);
        }
      }
    }
  }, [facingMode]);

  // Stop camera stream
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  // Capture frame from video
  const captureFrame = useCallback((): string | null => {
    if (!videoRef.current || !canvasRef.current) return null;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (!ctx) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    return canvas.toDataURL("image/jpeg", 0.8);
  }, []);

  // Start camera on mount
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  // Handle capture trigger
  useEffect(() => {
    if (captureTrigger > 0) {
      const imageData = captureFrame();
      if (imageData) {
        onCapture?.(imageData);
      }
    }
  }, [captureTrigger, captureFrame, onCapture]);

  // Handle continuous frame capture
  useEffect(() => {
    if (!onFrame) return;

    let animationId: number;
    let lastCapture = 0;
    const fps = 2; // Capture 2 frames per second for Gemini

    const captureLoop = (timestamp: number) => {
      if (timestamp - lastCapture >= 1000 / fps) {
        const imageData = captureFrame();
        if (imageData) {
          onFrame(imageData);
        }
        lastCapture = timestamp;
      }
      animationId = requestAnimationFrame(captureLoop);
    };

    animationId = requestAnimationFrame(captureLoop);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [onFrame, captureFrame]);

  return (
    <div className={cn("relative overflow-hidden rounded-2xl bg-black", className)}>
      {/* Video Stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="h-full w-full object-cover"
        style={{ transform: facingMode === "user" ? "scaleX(-1)" : "none" }}
      />

      {/* Hidden canvas for captures */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Loading State */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
          <div className="text-center text-white">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-white/30 border-t-white mx-auto" />
            <p className="text-lg">Starting camera...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/90 p-6">
          <div className="text-center text-white">
            <div className="mb-4 text-5xl">📷</div>
            <p className="text-lg font-medium">{error}</p>
            <button
              onClick={startCamera}
              className="mt-4 rounded-full bg-white px-6 py-2 text-black font-medium hover:bg-white/90"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* BP Monitor Guide Overlay */}
      {showOverlay && !isLoading && !error && (
        <div className="pointer-events-none absolute inset-0">
          {/* Center guide box */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-48 w-64 rounded-2xl border-4 border-white/50 shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]" />
          </div>

          {/* Instructions */}
          <div className="absolute bottom-4 left-0 right-0 text-center">
            <p className="rounded-full bg-black/60 px-4 py-2 text-white text-lg mx-4">
              Position BP monitor screen in the box
            </p>
          </div>

          {/* Corner guides */}
          <div className="absolute left-4 top-4 h-8 w-8 border-l-4 border-t-4 border-white/70" />
          <div className="absolute right-4 top-4 h-8 w-8 border-r-4 border-t-4 border-white/70" />
          <div className="absolute bottom-16 left-4 h-8 w-8 border-l-4 border-b-4 border-white/70" />
          <div className="absolute bottom-16 right-4 h-8 w-8 border-r-4 border-b-4 border-white/70" />
        </div>
      )}
    </div>
  );
}
