"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  LIVE_API_CONFIG,
  SYSTEM_INSTRUCTION,
  FUNCTION_DEFINITIONS,
} from "@/lib/gemini/client";
import type { AgentMode, AgentState } from "@/types";

// Type definitions for Gemini Live API
interface FunctionCall {
  name: string;
  args: Record<string, unknown>;
}

interface UseGeminiLiveOptions {
  onTranscript?: (text: string) => void;
  onResponse?: (text: string) => void;
  onFunctionCall?: (call: FunctionCall) => Promise<unknown>;
  onError?: (error: string) => void;
  onModeChange?: (mode: AgentMode) => void;
}

interface UseGeminiLiveReturn {
  state: AgentState;
  startSession: () => Promise<void>;
  endSession: () => void;
  initializeAudio: () => Promise<void>;
  startListening: () => void;
  stopListening: () => void;
  sendVideoFrame: (imageData: string) => Promise<void>;
  sendText: (text: string) => Promise<void>;
  analyserPlayback: React.RefObject<AnalyserNode | null>;
  analyserMic: React.RefObject<AnalyserNode | null>;
}

export function useGeminiLive(
  options: UseGeminiLiveOptions = {}
): UseGeminiLiveReturn {
  const {
    onTranscript,
    onResponse,
    onFunctionCall,
    onError,
    onModeChange,
  } = options;

  // ---- Refs ----
  const sessionRef = useRef<WebSocket | null>(null);

  // SEPARATE AudioContexts for playback and mic capture
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const playbackGainRef = useRef<GainNode | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  // AnalyserNodes for real-time audio visualization
  const analyserPlaybackRef = useRef<AnalyserNode | null>(null);
  const analyserMicRef = useRef<AnalyserNode | null>(null);

  // Audio diagnostics — log first few frames
  const audioFrameCountRef = useRef(0);

  // Audio scheduling — play fragments back-to-back with no gaps
  const nextPlayTimeRef = useRef(0);
  const speakingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Store callbacks in refs to prevent infinite re-render loops
  const onTranscriptRef = useRef(onTranscript);
  const onResponseRef = useRef(onResponse);
  const onFunctionCallRef = useRef(onFunctionCall);
  const onErrorRef = useRef(onError);
  const onModeChangeRef = useRef(onModeChange);

  onTranscriptRef.current = onTranscript;
  onResponseRef.current = onResponse;
  onFunctionCallRef.current = onFunctionCall;
  onErrorRef.current = onError;
  onModeChangeRef.current = onModeChange;

  const [state, setState] = useState<AgentState>({
    mode: "idle",
    is_connected: false,
  });

  // Update mode and notify
  const setMode = useCallback(
    (mode: AgentMode) => {
      setState((prev) => ({ ...prev, mode }));
      onModeChangeRef.current?.(mode);
    },
    []
  );

  // Mark speaking and set a silence timer — if no audio arrives for 1.5s, consider speaking done
  const markSpeaking = useCallback(() => {
    setMode("speaking");
    if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current);
    speakingTimerRef.current = setTimeout(() => {
      setMode("listening");
    }, 1500);
  }, [setMode]);

  // Play audio response — scheduled back-to-back for seamless playback
  const playAudio = useCallback(
    async (audioData: ArrayBuffer) => {
      try {
        // Create playback context + gain node once
        if (!playbackCtxRef.current) {
          const ctx = new AudioContext({ sampleRate: 24000 });
          playbackCtxRef.current = ctx;
          const gain = ctx.createGain();
          gain.gain.value = 1.0;

          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          analyser.smoothingTimeConstant = 0.7;
          analyserPlaybackRef.current = analyser;

          gain.connect(analyser);
          analyser.connect(ctx.destination);
          playbackGainRef.current = gain;
          console.log(`[BantayPuso] Playback AudioContext: requested=24000 actual=${ctx.sampleRate}`);
        }

        const ctx = playbackCtxRef.current;

        // Resume if suspended (required for user gesture on iOS)
        if (ctx.state === "suspended") {
          await ctx.resume();
        }

        // Gemini sends raw PCM 16-bit signed little-endian at 24kHz mono.
        // Some frames arrive with odd byteLength — truncate to aligned boundary.
        const alignedLength = Math.floor(audioData.byteLength / 2) * 2;
        if (alignedLength === 0) return;
        const pcm16 = new Int16Array(audioData, 0, alignedLength / 2);

        // Diagnostics: log first 5 frames
        const frameNum = audioFrameCountRef.current++;
        if (frameNum < 5) {
          const samples = Array.from(pcm16.slice(0, 8));
          console.log(`[BantayPuso] Audio frame #${frameNum}: bytes=${alignedLength} samples=${pcm16.length} first8=[${samples}]`);
        }

        const targetRate = 24000;
        const actualRate = ctx.sampleRate;
        const needsResample = actualRate !== targetRate;
        const sampleCount = needsResample
          ? Math.round(pcm16.length * actualRate / targetRate)
          : pcm16.length;

        const audioBuffer = ctx.createBuffer(1, sampleCount, actualRate);
        const channelData = audioBuffer.getChannelData(0);

        if (needsResample) {
          // Linear interpolation resampling (good enough for voice)
          for (let i = 0; i < sampleCount; i++) {
            const srcIdx = i * targetRate / actualRate;
            const lo = Math.floor(srcIdx);
            const hi = Math.min(lo + 1, pcm16.length - 1);
            const frac = srcIdx - lo;
            channelData[i] = (pcm16[lo] * (1 - frac) + pcm16[hi] * frac) / 32768;
          }
        } else {
          for (let i = 0; i < pcm16.length; i++) {
            channelData[i] = pcm16[i] / 32768;
          }
        }

        // Schedule playback through gain node to avoid clipping
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(playbackGainRef.current!);

        // Start at nextPlayTime or now if first fragment
        const startTime = Math.max(ctx.currentTime + 0.01, nextPlayTimeRef.current);
        source.start(startTime);
        nextPlayTimeRef.current = startTime + audioBuffer.duration;

        markSpeaking();
      } catch (error) {
        console.error("[BantayPuso] Error playing audio:", error);
      }
    },
    [markSpeaking]
  );

  // Handle function calls from Gemini
  const handleFunctionCall = useCallback(
    async (functionCall: FunctionCall) => {
      console.log("[BantayPuso] Function call received:", functionCall.name, functionCall.args);

      try {
        const result = await onFunctionCallRef.current?.(functionCall);

        // Send result back to Gemini
        if (
          sessionRef.current &&
          sessionRef.current.readyState === WebSocket.OPEN
        ) {
          sessionRef.current.send(
            JSON.stringify({
              toolResponse: {
                functionResponses: [
                  {
                    name: functionCall.name,
                    response: result,
                  },
                ],
              },
            })
          );
        }
      } catch (error) {
        console.error("[BantayPuso] Error handling function call:", error);
        onErrorRef.current?.(`Error in ${functionCall.name}`);
      }
    },
    []
  );

  // Start a new session using WebSocket
  const startSession = useCallback(async () => {
    try {
      const apiKey =
        process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        onErrorRef.current?.("Gemini API key not configured");
        return;
      }

      // Close existing session if any
      if (sessionRef.current) {
        sessionRef.current.close();
        sessionRef.current = null;
      }

      // Create WebSocket connection to Gemini Live API
      const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`;

      sessionRef.current = new WebSocket(wsUrl);

      // Gemini Live API sends binary audio frames — use arraybuffer not blob
      sessionRef.current.binaryType = "arraybuffer";

      // Reset play scheduling and diagnostics
      nextPlayTimeRef.current = 0;
      audioFrameCountRef.current = 0;

      sessionRef.current.onopen = () => {
        console.log("[BantayPuso] WebSocket opened, sending setup...");

        // Send setup message
        if (sessionRef.current) {
          const setupMsg = JSON.stringify({
            setup: {
              model: LIVE_API_CONFIG.model,
              generationConfig: LIVE_API_CONFIG.generationConfig,
              systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
              tools: [{ functionDeclarations: FUNCTION_DEFINITIONS }],
            },
          });
          console.log("[BantayPuso] Setup message sent");
          sessionRef.current.send(setupMsg);
        }
      };

      sessionRef.current.onmessage = async (event) => {
        try {
          // The Gemini Live API sends both JSON text and binary audio on the same WebSocket.
          // When binaryType="arraybuffer", text messages may also arrive as ArrayBuffer.
          // We must check: if the data looks like JSON (starts with '{'), parse it as JSON.
          // Otherwise it's real PCM audio.
          let jsonData: Record<string, unknown> | null = null;
          let audioData: ArrayBuffer | null = null;

          if (event.data instanceof ArrayBuffer) {
            const decoder = new TextDecoder("utf-8");
            const text = decoder.decode(event.data);
            if (text.startsWith("{") || text.startsWith("[")) {
              // This is a JSON message received as binary — parse it
              jsonData = JSON.parse(text);
            } else {
              // Real PCM audio data
              audioData = event.data;
            }
          } else {
            // String message — always JSON
            jsonData = JSON.parse(event.data.toString());
          }

          // Handle real audio
          if (audioData) {
            setState((prev) => {
              if (!prev.is_connected) {
                console.log("[BantayPuso] Connected! (received audio)");
              }
              return { ...prev, is_connected: true };
            });
            await playAudio(audioData);
            return;
          }

          // Handle JSON message
          if (!jsonData) return;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const data: any = jsonData;

          // Mark connected on any server response
          if (data.setupComplete || data.serverContent || data.toolCall) {
            setState((prev) => {
              if (!prev.is_connected) {
                console.log("[BantayPuso] Connected! (received JSON response)");
              }
              return { ...prev, is_connected: true };
            });
          }

          if (data.error) {
            console.error("[BantayPuso] Server error:", JSON.stringify(data.error));
            onErrorRef.current?.(`Server error: ${JSON.stringify(data.error)}`);
          }

          // Handle audio response (embedded in JSON, not binary)
          if (data.serverContent?.modelTurn?.parts) {
            for (const part of data.serverContent.modelTurn.parts) {
              if (part.inlineData?.mimeType?.startsWith("audio/")) {
                const audioData = atob(part.inlineData.data);
                const bytes = new Uint8Array(audioData.length);
                for (let i = 0; i < audioData.length; i++) {
                  bytes[i] = audioData.charCodeAt(i);
                }
                await playAudio(bytes.buffer);
              }
              if (part.text) {
                onResponseRef.current?.(part.text);
                setState((prev) => ({ ...prev, last_response: part.text }));
              }
            }
          }

          // Handle transcript (user's speech)
          if (data.serverContent?.transcript?.text) {
            const text = data.serverContent.transcript.text;
            onTranscriptRef.current?.(text);
            setState((prev) => ({ ...prev, last_transcript: text }));
          }

          // Handle function calls
          if (data.toolCall) {
            await handleFunctionCall(data.toolCall as FunctionCall);
          }

          // Handle turn complete — clear speaking state
          if (data.serverContent?.turnComplete) {
            if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current);
            speakingTimerRef.current = setTimeout(() => {
              setMode("listening");
            }, 500);
          }
        } catch (error) {
          console.error("[BantayPuso] Error parsing message:", error);
        }
      };

      sessionRef.current.onerror = () => {
        console.error("[BantayPuso] WebSocket error event");
      };

      sessionRef.current.onclose = (event) => {
        const reason = event.reason || "unknown";
        const code = event.code;
        console.log(`[BantayPuso] WebSocket closed: code=${code} reason="${reason}" wasClean=${event.wasClean}`);

        if (code !== 1000) {
          let errorMsg = `Connection closed (code ${code})`;
          if (code === 1006) errorMsg += " — connection dropped. Check network.";
          if (code === 1008) errorMsg += " — policy violation. Check model/config.";
          if (code === 1002) errorMsg += " — protocol error.";
          onErrorRef.current?.(errorMsg);
        }

        setState((prev) => ({
          ...prev,
          is_connected: false,
          mode: "idle",
        }));
      };

      setMode("idle");
    } catch (error) {
      console.error("[BantayPuso] Failed to start session:", error);
      onErrorRef.current?.("Failed to connect to Gemini");
    }
  }, [
    handleFunctionCall,
    playAudio,
    setMode,
  ]);

  // End session
  const endSession = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }

    // Stop mic capture
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close();
      micCtxRef.current = null;
    }

    // Stop playback
    if (playbackCtxRef.current) {
      playbackCtxRef.current.close();
      playbackCtxRef.current = null;
      playbackGainRef.current = null;
      analyserPlaybackRef.current = null;
    }
    nextPlayTimeRef.current = 0;
    audioFrameCountRef.current = 0;

    if (speakingTimerRef.current) {
      clearTimeout(speakingTimerRef.current);
      speakingTimerRef.current = null;
    }

    setState({ mode: "idle", is_connected: false });
  }, []);

  // Start listening (capture mic and send audio to Gemini)
  const startListening = useCallback(async () => {
    if (!sessionRef.current || !state.is_connected) {
      onErrorRef.current?.("Not connected to Gemini");
      return;
    }

    try {
      setMode("listening");

      // Get microphone — permission should already be granted from setup
      micStreamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // SEPARATE AudioContext for mic capture — do NOT touch playbackCtxRef
      // Request 16kHz but the browser may override (Safari often uses 48kHz)
      const TARGET_MIC_RATE = 16000;
      const micCtx = new AudioContext({ sampleRate: TARGET_MIC_RATE });
      micCtxRef.current = micCtx;

      const actualMicRate = micCtx.sampleRate;
      const needsMicResample = actualMicRate !== TARGET_MIC_RATE;
      console.log(`[BantayPuso] Mic AudioContext: requested=${TARGET_MIC_RATE} actual=${actualMicRate} needsResample=${needsMicResample}`);

      const source = micCtx.createMediaStreamSource(micStreamRef.current);

      // Mic analyser for real-time audio visualization
      const micAnalyser = micCtx.createAnalyser();
      micAnalyser.fftSize = 64;
      micAnalyser.smoothingTimeConstant = 0.7;
      analyserMicRef.current = micAnalyser;
      source.connect(micAnalyser);

      const processor = micCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      // Connect source → processor for capture
      // ScriptProcessorNode needs to be connected to keep onaudioprocess firing.
      // Use a silent gain node to prevent mic audio from reaching speakers.
      source.connect(processor);
      const silentGain = micCtx.createGain();
      silentGain.gain.value = 0;
      processor.connect(silentGain);
      silentGain.connect(micCtx.destination);

      processor.onaudioprocess = (event) => {
        if (
          !sessionRef.current ||
          sessionRef.current.readyState !== WebSocket.OPEN
        )
          return;

        const inputData = event.inputBuffer.getChannelData(0);

        // Resample to 16kHz if browser didn't honor our request
        let pcm16: Int16Array;
        if (needsMicResample) {
          const targetLen = Math.round(inputData.length * TARGET_MIC_RATE / actualMicRate);
          pcm16 = new Int16Array(targetLen);
          for (let i = 0; i < targetLen; i++) {
            const srcIdx = i * actualMicRate / TARGET_MIC_RATE;
            const lo = Math.floor(srcIdx);
            const hi = Math.min(lo + 1, inputData.length - 1);
            const frac = srcIdx - lo;
            const sample = inputData[lo] * (1 - frac) + inputData[hi] * frac;
            const s = Math.max(-1, Math.min(1, sample));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }
        } else {
          pcm16 = new Int16Array(inputData.length);
          for (let i = 0; i < inputData.length; i++) {
            const s = Math.max(-1, Math.min(1, inputData[i]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }
        }

        // Convert to base64 — chunked to avoid stack overflow with large arrays
        const bytes = new Uint8Array(pcm16.buffer);
        let binary = "";
        const chunkSize = 8192;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
          binary += String.fromCharCode.apply(null, Array.from(chunk));
        }

        sessionRef.current.send(
          JSON.stringify({
            realtimeInput: {
              mediaChunks: [
                {
                  mimeType: "audio/pcm;rate=16000",
                  data: btoa(binary),
                },
              ],
            },
          })
        );
      };

      console.log("[BantayPuso] Mic capture started");
    } catch (error) {
      console.error("[BantayPuso] Error starting mic capture:", error);
      onErrorRef.current?.("Could not access microphone");
      setMode("idle");
    }
  }, [state.is_connected, setMode]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close();
      micCtxRef.current = null;
    }
    analyserMicRef.current = null;
    setMode("idle");
    console.log("[BantayPuso] Mic capture stopped");
  }, [setMode]);

  // Send video frame
  const sendVideoFrame = useCallback(
    async (imageData: string) => {
      if (!sessionRef.current || !state.is_connected) return;

      try {
        const base64Data = imageData.replace(/^data:image\/\w+;base64,/, "");

        if (sessionRef.current.readyState === WebSocket.OPEN) {
          sessionRef.current.send(
            JSON.stringify({
              realtimeInput: {
                mediaChunks: [
                  {
                    mimeType: "image/jpeg",
                    data: base64Data,
                  },
                ],
              },
            })
          );
        }
      } catch (error) {
        console.error("[BantayPuso] Error sending video frame:", error);
      }
    },
    [state.is_connected]
  );

  // Send text message
  const sendText = useCallback(
    async (text: string) => {
      if (!sessionRef.current || !state.is_connected) {
        onErrorRef.current?.("Not connected to Gemini");
        return;
      }

      try {
        if (sessionRef.current.readyState === WebSocket.OPEN) {
          sessionRef.current.send(
            JSON.stringify({
              clientContent: {
                turns: [
                  {
                    role: "user",
                    parts: [{ text }],
                  },
                ],
                turnComplete: true,
              },
            })
          );
        }
      } catch (error) {
        console.error("[BantayPuso] Error sending text:", error);
        onErrorRef.current?.("Failed to send message");
      }
    },
    [state.is_connected]
  );

  // Send vision check with current camera frame embedded in the turn
  // This forces the model to analyze the actual image, not just "what it remembers seeing"
  const sendVisionCheck = useCallback(
    async (imageBase64: string) => {
      if (!sessionRef.current || !state.is_connected) return;

      try {
        if (sessionRef.current.readyState === WebSocket.OPEN) {
          const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
          sessionRef.current.send(
            JSON.stringify({
              clientContent: {
                turns: [
                  {
                    role: "user",
                    parts: [
                      {
                        inlineData: {
                          mimeType: "image/jpeg",
                          data: base64Data,
                        },
                      },
                      { text: "Check this frame silently. If you see any digital numbers on a screen, read them aloud and call save_screen_reading. If you see a label or bottle, log it. If you see food, log it. Otherwise, remain totally silent." },
                    ],
                  },
                ],
                turnComplete: true,
              },
            })
          );
          console.log("[BantayPuso] Vision check sent with embedded frame");
        }
      } catch (error) {
        console.error("[BantayPuso] Error sending vision check:", error);
      }
    },
    [state.is_connected]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      endSession();
    };
  }, [endSession]);

  const initializeAudio = useCallback(async () => {
    try {
      if (!playbackCtxRef.current) {
        const ctx = new AudioContext({ sampleRate: 24000 });
        playbackCtxRef.current = ctx;
        const gain = ctx.createGain();
        gain.gain.value = 1.0;
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.7;
        analyserPlaybackRef.current = analyser;
        gain.connect(analyser);
        analyser.connect(ctx.destination);
        playbackGainRef.current = gain;
      }
      if (playbackCtxRef.current.state === "suspended") {
        await playbackCtxRef.current.resume();
      }
      console.log("[BantayPuso] AudioContext explicitly unlocked via user gesture");
    } catch (e) {
      console.error("Failed to initialize audio:", e);
    }
  }, []);

  return {
    state,
    startSession,
    endSession,
    initializeAudio,
    startListening,
    stopListening,
    sendVideoFrame,
    sendText,
    analyserPlayback: analyserPlaybackRef,
    analyserMic: analyserMicRef,
  };
}

export type { UseGeminiLiveReturn };
