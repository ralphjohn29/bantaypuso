"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

type BreathingPhase = "inhale" | "hold" | "exhale" | "rest";
type BreathingPattern = "relaxing" | "energizing" | "sleep";

interface BreathingConfig {
  inhaleSeconds: number;
  holdSeconds: number;
  exhaleSeconds: number;
  restSeconds: number;
  cycles: number;
}

const BREATHING_PATTERNS: Record<BreathingPattern, BreathingConfig> = {
  relaxing: {
    inhaleSeconds: 4,
    holdSeconds: 4,
    exhaleSeconds: 6,
    restSeconds: 2,
    cycles: 5,
  },
  energizing: {
    inhaleSeconds: 3,
    holdSeconds: 1,
    exhaleSeconds: 3,
    restSeconds: 1,
    cycles: 8,
  },
  sleep: {
    inhaleSeconds: 4,
    holdSeconds: 7,
    exhaleSeconds: 8,
    restSeconds: 0,
    cycles: 6,
  },
};

interface BreathingAnimationProps {
  isActive: boolean;
  pattern?: BreathingPattern;
  durationSeconds?: number;
  onComplete?: () => void;
  onClose?: () => void;
  triggerReason?: string;
  className?: string;
}

export function BreathingAnimation({
  isActive,
  pattern = "relaxing",
  durationSeconds,
  onComplete,
  onClose,
  triggerReason,
  className,
}: BreathingAnimationProps) {
  const [phase, setPhase] = useState<BreathingPhase>("inhale");
  const [countdown, setCountdown] = useState(0);
  const [currentCycle, setCurrentCycle] = useState(1);

  const config = BREATHING_PATTERNS[pattern];
  const totalCycles = durationSeconds
    ? Math.floor(
        durationSeconds /
          (config.inhaleSeconds +
            config.holdSeconds +
            config.exhaleSeconds +
            config.restSeconds)
      )
    : config.cycles;

  useEffect(() => {
    if (!isActive) return;

    let phaseDurations: { phase: BreathingPhase; duration: number }[] = [];
    let currentIndex = 0;

    const startBreathing = () => {
      phaseDurations = [
        { phase: "inhale", duration: config.inhaleSeconds },
        { phase: "hold", duration: config.holdSeconds },
        { phase: "exhale", duration: config.exhaleSeconds },
        { phase: "rest", duration: config.restSeconds },
      ];
      currentIndex = 0;
      setPhase("inhale");
      setCountdown(config.inhaleSeconds);
    };

    startBreathing();

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Move to next phase
          currentIndex++;

          if (currentIndex >= phaseDurations.length) {
            // Completed a cycle
            setCurrentCycle((cycle) => {
              if (cycle >= totalCycles) {
                onComplete?.();
                return cycle;
              }
              return cycle + 1;
            });

            if (currentCycle >= totalCycles) {
              clearInterval(interval);
              return 0;
            }

            // Restart cycle
            currentIndex = 0;
          }

          const nextPhase = phaseDurations[currentIndex];
          setPhase(nextPhase.phase);
          return nextPhase.duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [
    isActive,
    config,
    totalCycles,
    currentCycle,
    onComplete,
  ]);

  if (!isActive) return null;

  const getPhaseConfig = () => {
    switch (phase) {
      case "inhale":
        return {
          text: "Breathe In",
          tagalog: "Humihinga nang malalim...",
          color: "text-blue-400",
          scale: 1.5,
          opacity: 1,
        };
      case "hold":
        return {
          text: "Hold",
          tagalog: "I-tagal...",
          color: "text-purple-400",
          scale: 1.5,
          opacity: 1,
        };
      case "exhale":
        return {
          text: "Breathe Out",
          tagalog: "Huminga nang dahan-dahan...",
          color: "text-green-400",
          scale: 1,
          opacity: 0.7,
        };
      case "rest":
        return {
          text: "Rest",
          tagalog: "Magpahinga...",
          color: "text-gray-400",
          scale: 1,
          opacity: 0.5,
        };
    }
  };

  const phaseConfig = getPhaseConfig();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={cn(
          "fixed inset-0 z-50 flex items-center justify-center",
          "bg-gradient-to-b from-slate-900 to-slate-800",
          className
        )}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          <X className="h-6 w-6 text-white" />
        </button>

        {/* Content */}
        <div className="flex flex-col items-center gap-8 text-center px-8">
          {/* Trigger reason */}
          {triggerReason && (
            <p className="text-white/70 text-lg max-w-md">
              {triggerReason}
            </p>
          )}

          {/* Animated circle */}
          <motion.div
            className="relative w-64 h-64"
            animate={{
              scale: phaseConfig.scale,
              opacity: phaseConfig.opacity,
            }}
            transition={{ duration: 1, ease: "easeInOut" }}
          >
            {/* Outer glow */}
            <motion.div
              className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 blur-xl opacity-50"
              animate={{
                scale: phase === "inhale" ? 1.2 : 1,
                opacity: phase === "inhale" ? 0.7 : 0.3,
              }}
              transition={{ duration: 1 }}
            />

            {/* Main circle */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-b from-blue-400 to-cyan-500 shadow-2xl flex items-center justify-center">
              <div className="text-center">
                <div className={cn("text-8xl font-light", phaseConfig.color)}>
                  {countdown}
                </div>
                <div className="text-white text-xl mt-2">{phaseConfig.text}</div>
              </div>
            </div>
          </motion.div>

          {/* Tagalog instruction */}
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-white/80 text-xl"
          >
            {phaseConfig.tagalog}
          </motion.p>

          {/* Cycle counter */}
          <div className="flex items-center gap-2">
            {Array.from({ length: totalCycles }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "w-2 h-2 rounded-full transition-colors",
                  i < currentCycle ? "bg-cyan-400" : "bg-white/20"
                )}
              />
            ))}
          </div>

          {/* Progress text */}
          <p className="text-white/50 text-sm">
            Cycle {currentCycle} of {totalCycles}
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
