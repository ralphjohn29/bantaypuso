"use client";

import { cn } from "@/lib/utils";
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface VoiceButtonProps {
  isListening: boolean;
  isSpeaking: boolean;
  isConnected: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  className?: string;
}

export function VoiceButton({
  isListening,
  isSpeaking,
  isConnected,
  onStartListening,
  onStopListening,
  className,
}: VoiceButtonProps) {
  const handlePress = () => {
    if (!isConnected) return;
    if (isListening) {
      onStopListening();
    } else {
      onStartListening();
    }
  };

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      {/* Main Voice Button */}
      <motion.button
        onClick={handlePress}
        disabled={!isConnected || isSpeaking}
        whileTap={{ scale: 0.95 }}
        className={cn(
          "relative h-32 w-32 rounded-full transition-all duration-300",
          "flex items-center justify-center",
          "shadow-lg",
          // Disabled state
          !isConnected && "bg-gray-300 cursor-not-allowed",
          // Speaking state
          isSpeaking && "bg-blue-500 cursor-wait",
          // Ready state
          isConnected && !isSpeaking && "bg-gradient-to-b from-green-400 to-green-600 hover:from-green-500 hover:to-green-700",
          // Listening state
          isListening && "bg-gradient-to-b from-red-400 to-red-600"
        )}
      >
        {/* Pulse animation when listening */}
        <AnimatePresence>
          {isListening && (
            <>
              <motion.div
                className="absolute inset-0 rounded-full bg-red-400"
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 1.5, opacity: 0 }}
                exit={{ scale: 1, opacity: 0 }}
                transition={{ duration: 1, repeat: Infinity }}
              />
              <motion.div
                className="absolute inset-0 rounded-full bg-red-400"
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 1.5, opacity: 0 }}
                exit={{ scale: 1, opacity: 0 }}
                transition={{ duration: 1, repeat: Infinity, delay: 0.5 }}
              />
            </>
          )}
        </AnimatePresence>

        {/* Icon */}
        {isSpeaking ? (
          <Volume2 className="h-16 w-16 text-white animate-pulse" />
        ) : isListening ? (
          <MicOff className="h-16 w-16 text-white" />
        ) : !isConnected ? (
          <MicOff className="h-16 w-16 text-gray-500" />
        ) : (
          <Mic className="h-16 w-16 text-white" />
        )}
      </motion.button>

      {/* Status Text */}
      <div className="text-center">
        <p
          className={cn(
            "text-xl font-medium",
            !isConnected && "text-gray-500",
            isListening && "text-red-500",
            isSpeaking && "text-blue-500",
            isConnected && !isListening && !isSpeaking && "text-green-600"
          )}
        >
          {!isConnected
            ? "Connecting..."
            : isSpeaking
              ? "Speaking..."
              : isListening
                ? "Listening..."
                : "Tap to speak"}
        </p>
        {isConnected && !isSpeaking && !isListening && (
          <p className="text-sm text-gray-500 mt-1">
            Say &quot;Lola&quot; or &quot;Lolo&quot; anytime
          </p>
        )}
      </div>

      {/* Voice Wave Visualization */}
      {isListening && (
        <div className="flex items-center gap-1 h-8">
          {[1, 2, 3, 4, 5].map((i) => (
            <motion.div
              key={i}
              className="w-1 bg-red-500 rounded-full"
              animate={{
                height: [16, 32, 16, 24, 16][i - 1],
              }}
              transition={{
                duration: 0.5,
                repeat: Infinity,
                repeatType: "reverse",
                delay: i * 0.1,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// Smaller inline voice indicator
export function VoiceIndicator({
  isActive,
  className,
}: {
  isActive: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-1",
        isActive ? "text-green-500" : "text-gray-400",
        className
      )}
    >
      {isActive ? (
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          <Volume2 className="h-5 w-5" />
        </motion.div>
      ) : (
        <VolumeX className="h-5 w-5" />
      )}
      <span className="text-sm font-medium">
        {isActive ? "Speaking" : "Muted"}
      </span>
    </div>
  );
}
