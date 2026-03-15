"use client";

import { useState, useCallback, useRef } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface UseVertexAIOptions {
  onMessage?: (text: string) => void;
  onFunctionCall?: (name: string, args: Record<string, unknown>) => Promise<unknown>;
  onError?: (error: string) => void;
}

interface UseVertexAIReturn {
  isLoading: boolean;
  isConnected: boolean;
  conversationHistory: Message[];
  sendMessage: (text: string, imageBase64?: string, imageMimeType?: string) => Promise<void>;
  clearHistory: () => void;
}

export function useVertexAI(options: UseVertexAIOptions = {}): UseVertexAIReturn {
  const { onMessage, onFunctionCall, onError } = options;

  const [isLoading, setIsLoading] = useState(false);
  const [_isConnected, setIsConnected] = useState(true); // Always connected to our backend
  const [conversationHistory, setConversationHistory] = useState<Message[]>([]);

  const abortControllerRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (text: string, imageBase64?: string) => {
      setIsLoading(true);
      abortControllerRef.current = new AbortController();

      // Add user message to history
      setConversationHistory((prev) => [...prev, { role: "user", content: text }]);

      try {
        const response = await fetch("/api/gemini/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            imageBase64,
            imageMimeType: imageBase64 ? "image/jpeg" : undefined,
            conversationHistory: conversationHistory.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        // Handle streaming response
        const reader = response.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();
        let fullResponse = "";
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          // Process SSE data
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (!data || data === "[DONE]") continue;

              try {
                const parsed = JSON.parse(data);

                // Extract text from Vertex AI response format
                if (parsed.candidates?.[0]?.content?.parts) {
                  for (const part of parsed.candidates[0].content.parts) {
                    if (part.text) {
                      fullResponse += part.text;
                      onMessage?.(part.text);
                    }

                    // Handle function calls
                    if (part.functionCall) {
                      const result = await onFunctionCall?.(
                        part.functionCall.name,
                        part.functionCall.args
                      );
                      console.log("Function call result:", result);
                    }
                  }
                }
              } catch {
                // Skip invalid JSON
                console.debug("Skipping invalid SSE data:", data);
              }
            }
          }
        }

        // Add assistant response to history
        if (fullResponse) {
          setConversationHistory((prev) => [
            ...prev,
            { role: "assistant", content: fullResponse },
          ]);
        }
      } catch (error) {
        if ((error as Error).name === "AbortError") {
          console.log("Request aborted");
        } else {
          console.error("Error sending message:", error);
          onError?.((error as Error).message);
        }
      } finally {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    },
    [conversationHistory, onMessage, onFunctionCall, onError]
  );

  const clearHistory = useCallback(() => {
    setConversationHistory([]);
  }, []);

  return {
    isLoading,
    isConnected: true as const,
    conversationHistory,
    sendMessage,
    clearHistory,
  };
}

// Helper to convert image file to base64
export async function imageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix
      const base64 = result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Helper to capture frame from video element
export function captureVideoFrame(video: HTMLVideoElement): string | null {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(video, 0, 0);

  // Get base64 data (remove data URL prefix)
  const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
  return dataUrl.split(",")[1];
}
