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
  startListening: () => void;
  stopListening: () => void;
  sendVideoFrame: (imageData: string) => Promise<void>;
  sendText: (text: string) => Promise<void>;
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

  const sessionRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  const [state, setState] = useState<AgentState>({
    mode: "idle",
    is_connected: false,
  });

  // Update mode and notify
  const setMode = useCallback(
    (mode: AgentMode) => {
      setState((prev) => ({ ...prev, mode }));
      onModeChange?.(mode);
    },
    [onModeChange]
  );

  // Play audio response
  const playAudio = useCallback(
    async (audioData: ArrayBuffer) => {
      try {
        if (!audioContextRef.current) {
          audioContextRef.current = new AudioContext({
            sampleRate: 24000,
          });
        }

        const audioContext = audioContextRef.current;
        const audioBuffer = await audioContext.decodeAudioData(audioData);

        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start();

        setMode("speaking");

        source.onended = () => {
          setMode("listening");
        };
      } catch (error) {
        console.error("Error playing audio:", error);
      }
    },
    [setMode]
  );

  // Handle function calls from Gemini
  const handleFunctionCall = useCallback(
    async (functionCall: FunctionCall) => {
      console.log("Function call received:", functionCall.name);

      try {
        const result = await onFunctionCall?.(functionCall);

        // Send result back to Gemini
        if (
          sessionRef.current &&
          sessionRef.current.readyState === WebSocket.OPEN
        ) {
          sessionRef.current.send(
            JSON.stringify({
              toolResponse: {
                name: functionCall.name,
                response: result,
              },
            })
          );
        }
      } catch (error) {
        console.error("Error handling function call:", error);
        onError?.(`Error in ${functionCall.name}`);
      }
    },
    [onFunctionCall, onError]
  );

  // Start a new session using WebSocket
  const startSession = useCallback(async () => {
    try {
      const apiKey =
        process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
      if (!apiKey) {
        onError?.("Gemini API key not configured");
        return;
      }

      // Create WebSocket connection to Gemini Live API
      const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${apiKey}`;

      sessionRef.current = new WebSocket(wsUrl);

      sessionRef.current.onopen = () => {
        console.log("Gemini Live session connected");
        setState((prev) => ({ ...prev, is_connected: true }));

        // Send setup message
        if (sessionRef.current) {
          sessionRef.current.send(
            JSON.stringify({
              setup: {
                model: LIVE_API_CONFIG.model,
                generationConfig: LIVE_API_CONFIG.generationConfig,
                systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
                tools: [{ functionDeclarations: FUNCTION_DEFINITIONS }],
              },
            })
          );
        }
      };

      sessionRef.current.onmessage = async (event) => {
        try {
          const data = JSON.parse(event.data.toString());

          // Handle audio response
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
                onResponse?.(part.text);
                setState((prev) => ({ ...prev, last_response: part.text }));
              }
            }
          }

          // Handle transcript (user's speech)
          if (data.serverContent?.transcript?.text) {
            const text = data.serverContent.transcript.text;
            onTranscript?.(text);
            setState((prev) => ({ ...prev, last_transcript: text }));
          }

          // Handle function calls
          if (data.toolCall) {
            await handleFunctionCall(data.toolCall as FunctionCall);
          }

          // Handle turn complete
          if (data.serverContent?.turnComplete) {
            setMode("listening");
          }
        } catch (error) {
          console.error("Error parsing WebSocket message:", error);
        }
      };

      sessionRef.current.onerror = (error) => {
        console.error("Gemini Live error:", error);
        onError?.("Connection error occurred");
        setState((prev) => ({
          ...prev,
          error: "Connection error",
          is_connected: false,
        }));
      };

      sessionRef.current.onclose = () => {
        console.log("Gemini Live session closed");
        setState((prev) => ({
          ...prev,
          is_connected: false,
          mode: "idle",
        }));
      };

      setMode("idle");
    } catch (error) {
      console.error("Failed to start session:", error);
      onError?.("Failed to connect to Gemini");
    }
  }, [
    onError,
    onResponse,
    onTranscript,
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
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setState({
      mode: "idle",
      is_connected: false,
    });
  }, []);

  // Start listening (capture and send audio)
  const startListening = useCallback(async () => {
    if (!sessionRef.current || !state.is_connected) {
      onError?.("Not connected to Gemini");
      return;
    }

    try {
      setMode("listening");

      // Get microphone access
      mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      const audioContext = new AudioContext({ sampleRate: 16000 });
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(mediaStreamRef.current);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      source.connect(processor);
      processor.connect(audioContext.destination);

      processor.onaudioprocess = (event) => {
        if (
          !sessionRef.current ||
          sessionRef.current.readyState !== WebSocket.OPEN
        )
          return;

        const inputData = event.inputBuffer.getChannelData(0);
        const pcmData = new Int16Array(inputData.length);

        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]));
          pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }

        // Convert to base64
        const base64 = btoa(
          String.fromCharCode(...new Uint8Array(pcmData.buffer))
        );

        sessionRef.current.send(
          JSON.stringify({
            realtimeInput: {
              mediaChunks: [
                {
                  mimeType: "audio/pcm;rate=16000",
                  data: base64,
                },
              ],
            },
          })
        );
      };
    } catch (error) {
      console.error("Error starting audio capture:", error);
      onError?.("Could not access microphone");
      setMode("idle");
    }
  }, [state.is_connected, onError, setMode]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    setMode("idle");
  }, [setMode]);

  // Send video frame
  const sendVideoFrame = useCallback(
    async (imageData: string) => {
      if (!sessionRef.current || !state.is_connected) {
        onError?.("Not connected to Gemini");
        return;
      }

      try {
        // Remove data URL prefix if present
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
        console.error("Error sending video frame:", error);
        onError?.("Failed to send image");
      }
    },
    [state.is_connected, onError]
  );

  // Send text message
  const sendText = useCallback(
    async (text: string) => {
      if (!sessionRef.current || !state.is_connected) {
        onError?.("Not connected to Gemini");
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
        console.error("Error sending text:", error);
        onError?.("Failed to send message");
      }
    },
    [state.is_connected, onError]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      endSession();
    };
  }, [endSession]);

  return {
    state,
    startSession,
    endSession,
    startListening,
    stopListening,
    sendVideoFrame,
    sendText,
  };
}

export type { UseGeminiLiveReturn };
