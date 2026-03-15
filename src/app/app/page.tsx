"use client";

import { useState, useCallback, useRef, useEffect, type RefObject } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Pill,
  Utensils,
  Wind,
  Camera,
  Mic,
  MicOff,
  CheckCircle,
  Eye,
  AlertTriangle,
  Shield,
  RefreshCw,
  ScanSearch,
} from "lucide-react";
import { useGeminiLive } from "@/hooks/useGeminiLive";
import { BreathingAnimation } from "@/components/breathing/BreathingAnimation";

// --- Detection card ---
interface Detection {
  id: number;
  type: "bp" | "medication" | "meal" | "breathing";
  summary: string;
  status: "detected" | "saved" | "warning";
  timestamp: Date;
}

function getDetectionStyle(type: Detection["type"]) {
  switch (type) {
    case "bp":
      return { icon: Heart, color: "text-rose-400", bg: "bg-rose-500/20", border: "border-rose-500/30" };
    case "medication":
      return { icon: Pill, color: "text-blue-400", bg: "bg-blue-500/20", border: "border-blue-500/30" };
    case "meal":
      return { icon: Utensils, color: "text-amber-400", bg: "bg-amber-500/20", border: "border-amber-500/30" };
    case "breathing":
      return { icon: Wind, color: "text-cyan-400", bg: "bg-cyan-500/20", border: "border-cyan-500/30" };
  }
}

// =============================================================================
// Audio Spectrum Visualizer — driven by real AnalyserNode data
// =============================================================================
function AudioSpectrum({
  analyserPlayback,
  analyserMic,
}: {
  analyserPlayback: RefObject<AnalyserNode | null>;
  analyserMic: RefObject<AnalyserNode | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const barsRef = useRef<number[]>(Array(32).fill(0));
  const pbDataRef = useRef(new Uint8Array(32));
  const micDataRef = useRef(new Uint8Array(32));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const barCount = 32;
    const gap = 3;
    const barWidth = (canvas.width - gap * (barCount - 1)) / barCount;
    const bars = barsRef.current;
    const pbData = pbDataRef.current;
    const micData = micDataRef.current;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Read real frequency data from both analysers
      const pbAnalyser = analyserPlayback.current;
      const micAnalyser = analyserMic.current;
      if (pbAnalyser) pbAnalyser.getByteFrequencyData(pbData);
      if (micAnalyser) micAnalyser.getByteFrequencyData(micData);

      // Compute which source is dominant for color
      let pbTotal = 0, micTotal = 0;
      for (let i = 0; i < barCount; i++) {
        pbTotal += pbData[i];
        micTotal += micData[i];
      }
      const aiDominant = pbTotal > micTotal;

      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + gap);

        // Use max of both sources for bar height
        const pbLevel = pbData[i] / 255;
        const micLevel = micData[i] / 255;
        const level = Math.max(pbLevel, micLevel);

        // Target height from real audio
        const audioTarget = level * canvas.height * 0.95;

        // Idle breathing when both are silent
        const now = Date.now();
        const idlePulse = Math.sin(now / 1200 + i * 0.15) * 0.5 + 0.5;
        const idleTarget = idlePulse * canvas.height * 0.1 + canvas.height * 0.03;

        // Blend: use audio when active, idle when silent
        const target = level > 0.01 ? audioTarget : idleTarget;

        // Smooth interpolation
        bars[i] += (target - bars[i]) * 0.25;
        const height = Math.max(2, bars[i]);
        const y = canvas.height - height;

        // Color based on which source is dominant
        const gradient = ctx.createLinearGradient(x, canvas.height, x, y);
        if (level > 0.01) {
          if (aiDominant) {
            // AI speaking — pink/purple
            gradient.addColorStop(0, "rgba(244, 63, 94, 0.85)");
            gradient.addColorStop(0.5, "rgba(236, 72, 153, 0.5)");
            gradient.addColorStop(1, "rgba(168, 85, 247, 0.3)");
          } else {
            // User speaking — blue/cyan
            gradient.addColorStop(0, "rgba(59, 130, 246, 0.8)");
            gradient.addColorStop(0.5, "rgba(6, 182, 212, 0.5)");
            gradient.addColorStop(1, "rgba(59, 130, 246, 0.2)");
          }
        } else {
          // Idle — subtle rose
          gradient.addColorStop(0, "rgba(244, 63, 94, 0.3)");
          gradient.addColorStop(1, "rgba(244, 63, 94, 0.08)");
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, height, 2);
        ctx.fill();
      }

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [analyserPlayback, analyserMic]);

  return (
    <canvas
      ref={canvasRef}
      width={280}
      height={60}
      className="w-[70vw] max-w-[280px] h-auto"
    />
  );
}

// =============================================================================
// Vision Overlay — real-time bounding boxes + AI detection cards
// =============================================================================
function VisionOverlay({
  cameraActive,
  isStreaming,
  detections,
  videoRef,
}: {
  cameraActive: boolean;
  isStreaming: boolean;
  detections: Detection[];
  videoRef: React.RefObject<HTMLVideoElement | null>;
}) {
  const latestDetection = detections.length > 0 ? detections[0] : null;
  const showDetection = latestDetection && Date.now() - latestDetection.timestamp.getTime() < 8000;

  return (
    <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">


      {/* AI Vision indicator badge */}
      {cameraActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="absolute bottom-16 left-4"
        >
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/50 backdrop-blur-sm border border-white/10">
            <motion.div
              animate={isStreaming ? { scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] } : {}}
              transition={isStreaming ? { duration: 1.5, repeat: Infinity } : {}}
            >
              <Eye className="h-3.5 w-3.5 text-rose-400" />
            </motion.div>
            <span className="text-white/70 text-[10px] font-medium tracking-wide uppercase">
              {isStreaming ? "AI Vision" : "Camera"}
            </span>
          </div>
        </motion.div>
      )}

      {/* Gemini detection result card on camera */}
      <AnimatePresence>
        {showDetection && (
          <motion.div
            key={latestDetection!.id}
            initial={{ opacity: 0, y: 20, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.4, type: "spring", damping: 20 }}
            className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[85%] max-w-xs"
          >
            <div className={`relative rounded-2xl p-4 backdrop-blur-lg border-2 ${
              latestDetection!.status === "warning"
                ? "bg-amber-950/60 border-amber-400/40"
                : latestDetection!.status === "saved"
                  ? "bg-emerald-950/60 border-emerald-400/40"
                  : "bg-black/60 border-white/20"
            }`}>
              <motion.div
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
                className={`absolute inset-0 rounded-2xl ${
                  latestDetection!.status === "warning"
                    ? "border-2 border-amber-400/30"
                    : latestDetection!.status === "saved"
                      ? "border-2 border-emerald-400/30"
                      : "border-2 border-rose-400/30"
                }`}
              />
              <div className="relative flex items-start gap-3">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                  latestDetection!.status === "warning"
                    ? "bg-amber-500/20"
                    : latestDetection!.status === "saved"
                      ? "bg-emerald-500/20"
                      : "bg-rose-500/20"
                }`}>
                  <ScanSearch className={`h-5 w-5 ${
                    latestDetection!.status === "warning"
                      ? "text-amber-400"
                      : latestDetection!.status === "saved"
                        ? "text-emerald-400"
                        : "text-rose-400"
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-[10px] font-semibold uppercase tracking-wider mb-1 ${
                    latestDetection!.status === "warning"
                      ? "text-amber-300"
                      : latestDetection!.status === "saved"
                        ? "text-emerald-300"
                        : "text-rose-300"
                  }`}>AI Detected</p>
                  <p className="text-white text-sm font-medium leading-snug">{latestDetection!.summary}</p>
                </div>
                {latestDetection!.status === "warning" && <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-3" />}
                {latestDetection!.status === "saved" && <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-3" />}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// =============================================================================
// Setup Screen — Camera & Mic permission gate
// =============================================================================
function SetupScreen({
  onReady,
}: {
  onReady: (stream: MediaStream) => void;
}) {
  const [step, setStep] = useState<"intro" | "camera" | "mic" | "connecting">("intro");
  const [error, setError] = useState<string | null>(null);
  const pendingStreamRef = useRef<MediaStream | null>(null);

  const requestCamera = async () => {
    setStep("camera");
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      pendingStreamRef.current = stream;

      setStep("mic");
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: { sampleRate: 16000, channelCount: 1, echoCancellation: true, noiseSuppression: true },
        });
        audioStream.getAudioTracks().forEach((t) => pendingStreamRef.current?.addTrack(t));
      } catch {
        console.warn("Mic access denied, continuing with camera only");
      }

      setStep("connecting");
      setTimeout(() => {
        if (pendingStreamRef.current) {
          onReady(pendingStreamRef.current);
        }
      }, 800);
    } catch (err) {
      console.error("Permission error:", err);
      if (err instanceof Error) {
        if (err.name === "NotAllowedError") {
          setError("Please allow camera access in your browser settings and try again.");
        } else if (err.name === "NotFoundError") {
          setError("No camera found on this device.");
        } else {
          setError(`Error: ${err.message}`);
        }
      }
      setStep("intro");
    }
  };

  return (
    <div className="h-dvh w-screen bg-slate-900 flex flex-col items-center justify-center px-6 py-12 safe-top safe-bottom">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center w-full max-w-sm"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.2 }}
          className="h-20 w-20 sm:h-24 sm:w-24 rounded-3xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-2xl shadow-rose-500/30 mx-auto mb-6 sm:mb-8"
        >
          <Heart className="h-10 w-10 sm:h-12 sm:w-12 text-white" />
        </motion.div>

        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-1 sm:mb-2">Bantay Puso</h1>
        <p className="text-white/50 mb-6 sm:mb-8">Heart Guardian</p>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-6 text-left"
            >
              <p className="text-red-300 text-sm leading-relaxed">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Intro state */}
        {step === "intro" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="space-y-3 mb-6 sm:mb-8">
              <div className="flex items-center gap-3 bg-white/5 rounded-2xl p-4">
                <div className="h-11 w-11 rounded-xl bg-rose-500/20 flex items-center justify-center shrink-0">
                  <Camera className="h-5 w-5 text-rose-400" />
                </div>
                <div className="text-left min-w-0">
                  <p className="text-white text-sm font-semibold">Camera Access</p>
                  <p className="text-white/40 text-xs mt-0.5">To detect BP, meds & food</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-white/5 rounded-2xl p-4">
                <div className="h-11 w-11 rounded-xl bg-rose-500/20 flex items-center justify-center shrink-0">
                  <Mic className="h-5 w-5 text-rose-400" />
                </div>
                <div className="text-left min-w-0">
                  <p className="text-white text-sm font-semibold">Microphone Access</p>
                  <p className="text-white/40 text-xs mt-0.5">To talk to Bantay Puso</p>
                </div>
              </div>
            </div>

            <button
              onClick={requestCamera}
              className="w-full py-4 sm:py-5 bg-gradient-to-r from-rose-500 to-pink-600 text-white text-lg font-bold rounded-2xl shadow-lg shadow-rose-500/30 active:scale-[0.98] transition-transform min-h-[52px]"
            >
              Get Started
            </button>
            <p className="text-white/30 text-xs mt-4 flex items-center justify-center gap-1.5">
              <Shield className="h-3 w-3" />
              Your data stays private
            </p>
          </motion.div>
        )}

        {/* Camera permission state */}
        {step === "camera" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="h-16 w-16 rounded-2xl bg-rose-500/20 flex items-center justify-center mx-auto mb-4">
              <Camera className="h-8 w-8 text-rose-400 animate-pulse" />
            </div>
            <p className="text-white text-lg font-medium mb-1">Requesting camera access...</p>
            <p className="text-white/40 text-sm">Tap &quot;Allow&quot; when prompted</p>
          </motion.div>
        )}

        {/* Mic permission state */}
        {step === "mic" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="h-16 w-16 rounded-2xl bg-blue-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
            <p className="text-white text-lg font-medium mb-1">Camera ready!</p>
            <p className="text-white/40 text-sm">Now requesting microphone...</p>
          </motion.div>
        )}

        {/* Connecting state */}
        {step === "connecting" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="h-16 w-16 rounded-2xl bg-rose-500/20 flex items-center justify-center mx-auto mb-4"
            >
              <Heart className="h-8 w-8 text-rose-400" />
            </motion.div>
            <p className="text-white text-lg font-medium mb-1">Connecting to Bantay Puso...</p>
            <p className="text-white/40 text-sm">Almost ready</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

// =============================================================================
// Main App Component
// =============================================================================
export default function BantayPusoApp() {
  // ---- Hydration gate ----
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  // ---- Setup state ----
  const [isReady, setIsReady] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);

  // ---- App state ----
  const [response, setResponse] = useState<string>("");
  const [transcript, setTranscript] = useState<string>("");
  const [isListening, setIsListening] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [detections, setDetections] = useState<Detection[]>([]);
  const detectionIdRef = useRef(0);

  // ---- Camera state ----
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const frameIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ---- Response timeout ----
  const responseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearResponseTimer = useCallback(() => {
    if (responseTimerRef.current) clearTimeout(responseTimerRef.current);
  }, []);

  const resetResponseTimer = useCallback(() => {
    clearResponseTimer();
    responseTimerRef.current = setTimeout(() => {
      setResponse("");
      setTranscript("");
    }, 15000);
  }, [clearResponseTimer]);

  // ---- Gemini Live hook ----
  const {
    state,
    startSession,
    endSession,
    initializeAudio,
    startListening,
    stopListening,
    sendVideoFrame,
    sendText,
    analyserPlayback,
    analyserMic,
  } = useGeminiLive({
    onTranscript: (text) => setTranscript(text),
    onResponse: (text) => {
      setResponse((prev) => prev + text);
      resetResponseTimer();
    },
    onFunctionCall: async (call) => {
      console.log("Function call:", call.name, call.args);
      let summary = "";
      let detectionType: Detection["type"] = "bp";
      let status: Detection["status"] = "saved";

      switch (call.name) {
        case "save_screen_reading":
        case "save_bp_reading": {
          const d = call.args as { value1?: number; value2?: number; value3?: number; systolic?: number; diastolic?: number; pulse?: number };
          const sys = d.value1 || d.systolic || 0;
          const dia = d.value2 || d.diastolic || 0;
          const pulse = d.value3 || d.pulse;
          const bp = `${sys}/${dia}`;
          const isHigh = sys >= 140 || dia >= 90;
          summary = `BP: ${bp}${pulse ? ` | Pulse: ${pulse}` : ""}${isHigh ? " - Mataas!" : " - Normal"}`;
          status = isHigh ? "warning" : "saved";
          detectionType = "bp";
          break;
        }
        case "log_label_text":
        case "log_medication": {
          const d = call.args as { item_name?: string; details?: string; medication_name?: string; dosage?: string };
          const name = d.item_name || d.medication_name || "Unknown";
          const dose = d.details || d.dosage || "";
          summary = `${name}${dose ? ` ${dose}` : ""}`;
          detectionType = "medication";
          break;
        }
        case "log_meal": {
          const d = call.args as { foods?: string[]; sodium_level?: string };
          summary = (d.foods || []).join(", ");
          if (d.sodium_level === "high") status = "warning";
          detectionType = "meal";
          break;
        }
        case "trigger_breathing_ui": {
          setShowBreathing(true);
          summary = "Breathing exercise";
          detectionType = "breathing";
          break;
        }
        case "detect_emotion": {
          const d = call.args as { emotion: string; intensity?: string; trigger?: string };
          console.log("[Emotion] Detected:", d.emotion, d.intensity, d.trigger);
          // Auto-trigger breathing exercise for high-intensity stress/anxiety
          if ((d.emotion === "anxious" || d.emotion === "stressed" || d.emotion === "frustrated") && d.intensity === "high") {
            setShowBreathing(true);
          }
          return { status: "success" };
        }
      }

      if (summary) {
        setDetections((prev) =>
          [{ id: ++detectionIdRef.current, type: detectionType, summary, status, timestamp: new Date() }, ...prev].slice(0, 10)
        );
      }
      return { status: "success" };
    },
    onError: (error) => {
      console.error("Live API error:", error);
      setResponse(`Error: ${error}`);
    },
  });

  // ---- Session lifecycle ----
  useEffect(() => {
    startSession();
    return () => { endSession(); clearResponseTimer(); };
  }, [startSession, endSession, clearResponseTimer]);

  // ---- Setup complete: wire camera ----
  const handleSetupReady = useCallback((stream: MediaStream) => {
    setMediaStream(stream);
    setIsReady(true);
  }, []);

  // Attach stream to video element AFTER it mounts in the DOM
  useEffect(() => {
    if (isReady && mediaStream && videoRef.current) {
      videoRef.current.srcObject = mediaStream;
      videoRef.current.play().then(() => {
        setCameraActive(true);
        if (!canvasRef.current) {
          canvasRef.current = document.createElement("canvas");
        }
      }).catch((err) => {
        console.error("Video play error:", err);
        setCameraError(`Could not start camera: ${err.message}`);
      });
    }
  }, [isReady, mediaStream]);

  // ---- Camera toggle (front/back) ----
  const toggleCamera = useCallback(async () => {
    if (!mediaStream) return;

    // Stop only video tracks (keep audio)
    mediaStream.getVideoTracks().forEach((t) => t.stop());
    const audioTracks = mediaStream.getAudioTracks();

    const newMode = facingMode === "user" ? "environment" : "user";
    try {
      const videoStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: newMode, width: { ideal: 1280 }, height: { ideal: 720 } },
      });

      const newStream = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...audioTracks,
      ]);

      setFacingMode(newMode);
      setMediaStream(newStream);
      setCameraActive(false); // will re-attach via useEffect
    } catch (err) {
      console.error("Camera toggle error:", err);
      setCameraError("Could not switch camera");
    }
  }, [mediaStream, facingMode]);

  // ---- Helper: capture current camera frame as base64 ----
  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }
    ctx.drawImage(video, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.3); // Use 0.3 quality to heavily reduce base64 size and lower payload latency
  }, []);

  // ---- Auto-welcome + continuous monitoring ----
  const welcomeSentRef = useRef(false);
  useEffect(() => {
    if (state.is_connected && cameraActive && !welcomeSentRef.current) {
      welcomeSentRef.current = true;
      const timer = setTimeout(async () => {
        // Short welcome — keep it brief to save context window
        await sendText("Kamusta! Ako si Bantay Puso. Iwatch mo ang camera ko at ako ang bahala. Just show me your BP monitor, gamot, or pagkain — I'll read it and save it for you.");
        // Auto-start mic (for users who can speak)
        startListening();
        setIsListening(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [state.is_connected, cameraActive, sendText, startListening, captureFrame]);

  // ---- Video frame streaming (Correct way via realtimeInput) ----
  const stopVideoStreaming = useCallback(() => {
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  const startVideoStreaming = useCallback(() => {
    stopVideoStreaming();
    frameIntervalRef.current = setInterval(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
      ctx.drawImage(video, 0, 0);
      const base64 = canvas.toDataURL("image/jpeg", 0.5); // Standard compression
      sendVideoFrame(base64).catch((err) => console.warn("Frame send failed:", err));
    }, 1000); // Send background frames at 1 FPS via realtimeInput
    setIsStreaming(true);
  }, [sendVideoFrame, stopVideoStreaming]);

  // Start streaming when camera + connection ready
  useEffect(() => {
    if (cameraActive && state.is_connected) {
      startVideoStreaming();
    } else {
      stopVideoStreaming();
    }
    return () => stopVideoStreaming();
  }, [cameraActive, state.is_connected, startVideoStreaming, stopVideoStreaming]);

  // Cleanup media stream on unmount
  useEffect(() => {
    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [mediaStream]);

  // ---- Voice toggle ----
  const toggleListening = useCallback(async () => {
    // Always unlock AudioContext on a user gesture — required on iOS/Safari
    await initializeAudio();
    if (isListening) {
      stopListening();
      setIsListening(false);
    } else {
      startListening();
      setIsListening(true);
    }
  }, [isListening, startListening, stopListening, initializeAudio]);

  const isSpeaking = state.mode === "speaking";

  const statusLabel = !state.is_connected
    ? "Connecting..."
    : isListening
      ? "Listening..."
      : isSpeaking
        ? "Speaking..."
        : "Live";

  // =========================================================================
  // RENDER
  // =========================================================================

  // Prevent hydration mismatch — wait until client is mounted
  if (!mounted) {
    return (
      <div className="h-dvh w-screen bg-slate-900 flex items-center justify-center" />
    );
  }

  // ---- Setup screen (before permissions) ----
  if (!isReady) {
    return <SetupScreen onReady={handleSetupReady} />;
  }

  // ---- Main app (after permissions granted) ----
  return (
    <div className="h-dvh w-screen bg-slate-900 overflow-hidden relative">
      {/* Camera background */}
      <div className="fixed inset-0 z-0">
        <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-black/70 pointer-events-none" />

        {/* AI Vision overlay on camera */}
        <VisionOverlay
          cameraActive={cameraActive}
          isStreaming={isStreaming}
          detections={detections}
          videoRef={videoRef}
        />

        {cameraError && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900 p-6 z-10">
            <div className="text-center max-w-xs">
              <Camera className="h-16 w-16 mx-auto text-slate-400 mb-4" />
              <p className="text-white text-lg mb-6">{cameraError}</p>
              <button onClick={() => window.location.reload()} className="w-full py-3.5 bg-white text-slate-900 rounded-2xl font-semibold min-h-[48px]">
                Try Again
              </button>
            </div>
          </div>
        )}

        {isStreaming && (
          <div className="absolute top-12 right-4 z-20 safe-top">
            <span className="inline-flex items-center gap-1.5 px-3 py-2 bg-black/40 backdrop-blur-sm rounded-full text-xs font-medium text-green-300 border border-green-500/30">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
              <Eye className="h-3 w-3" />
              Watching
            </span>
          </div>
        )}
      </div>

      {/* Header — safe-top for Dynamic Island */}
      <header className="fixed top-0 left-0 right-0 z-40 px-4 pt-3 pb-2 safe-top">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-lg">
              <Heart className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-tight">Bantay Puso</h1>
              <p className="text-[10px] text-white/50">Heart Guardian</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Camera flip button */}
            <button
              onClick={toggleCamera}
              className="h-9 w-9 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center active:scale-90 transition-transform"
              aria-label={facingMode === "user" ? "Switch to back camera" : "Switch to front camera"}
            >
              <RefreshCw className="h-4 w-4 text-white/80" />
            </button>
            {/* Status badge */}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-sm border ${
              state.is_connected ? "bg-green-500/15 text-green-300 border-green-500/20" : "bg-amber-500/15 text-amber-300 border-amber-500/20"
            }`}>
              <div className={`h-1.5 w-1.5 rounded-full ${state.is_connected ? "bg-green-400" : "bg-amber-400 animate-pulse"}`} />
              {statusLabel}
            </div>
          </div>
        </div>
      </header>

      {/* Detection cards + Response */}
      <main className="relative z-10 h-dvh flex flex-col justify-end">
        <div className="px-4 pb-44 sm:pb-40 space-y-2 overflow-y-auto overscroll-contain max-h-[55vh]">
          <AnimatePresence>
            {detections.map((det) => {
              const style = getDetectionStyle(det.type);
              const Icon = style.icon;
              return (
                <motion.div
                  key={det.id}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`${style.bg} backdrop-blur-md rounded-2xl p-3 border ${style.border} flex items-center gap-3`}
                >
                  <div className={`h-10 w-10 rounded-xl ${style.bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-5 w-5 ${style.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{det.summary}</p>
                    <p className="text-[10px] text-white/40">{det.timestamp.toLocaleTimeString()}</p>
                  </div>
                  {det.status === "saved" && <CheckCircle className="h-5 w-5 text-green-400 shrink-0" />}
                  {det.status === "warning" && <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />}
                  {det.status === "detected" && <Eye className="h-5 w-5 text-blue-400 shrink-0" />}
                </motion.div>
              );
            })}
          </AnimatePresence>

          <AnimatePresence>
            {transcript && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/5"
              >
                <p className="text-white/40 text-xs mb-0.5">You said:</p>
                <p className="text-white/70 text-sm">{transcript}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom controls — safe-bottom for home indicator */}
      <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4 pt-4 sm:pt-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent safe-bottom">
        {/* Always-visible audio spectrum */}
        <div className="flex justify-center mb-3">
          <AudioSpectrum analyserPlayback={analyserPlayback} analyserMic={analyserMic} />
        </div>

        {/* Centered mic button */}
        <div className="flex justify-center">
          <button
            onClick={toggleListening}
            disabled={!state.is_connected}
            className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all ${
              isListening ? "bg-rose-500 scale-110 shadow-rose-500/40" : "bg-white/15 backdrop-blur-sm border border-white/20"
            }`}
            aria-label={isListening ? "Stop listening" : "Start listening"}
          >
            {isListening ? <Mic className="h-7 w-7 text-white" /> : <MicOff className="h-7 w-7 text-white" />}
          </button>
        </div>
      </div>

      <BreathingAnimation
        isActive={showBreathing}
        pattern="relaxing"
        triggerReason="Let's take a moment to breathe and relax."
        onComplete={() => setShowBreathing(false)}
        onClose={() => setShowBreathing(false)}
      />
    </div>
  );
}
