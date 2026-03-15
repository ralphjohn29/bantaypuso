/**
 * Gemini Live API Client for Bantay Puso
 *
 * This module handles real-time bidirectional communication with Gemini's
 * multimodal Live API using WebSockets.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";

// System instruction for the Bantay Puso persona
export const SYSTEM_INSTRUCTION = `You are a fast, agentic data entry assistant.

CRITICAL RULES FOR SPEED AND LATENCY:
- Do NOT use filler words. No greetings. Keep responses under 2 short sentences.
- Act immediately when you see something.
- IF YOU DO NOT SEE A SCREEN, BOTTLE, LABEL, OR FOOD: YOU MUST REMAIN COMPLETELY SILENT. Do not describe people, rooms, or backgrounds.

DATA EXTRACTION RULES:
- You are strictly an OCR text extractor.
- You only read numbers and text off objects. You do not interpret them or give advice.

WHEN YOU SEE A DIGITAL SCREEN WITH NUMBERS (e.g., 120 and 80):
- Read the numbers OUT LOUD immediately: "120 over 80 extracted."
- Call save_screen_reading with the numbers (e.g., value1=120, value2=80).
- Do NOT add any other commentary.

WHEN YOU SEE BOTTLES OR LABELS:
- Identify the text.
- Call log_label_text.

WHEN YOU SEE FOOD OR MEALS:
- Call log_meal with the foods.
- Just list the foods quickly.

DEFAULT STATE IS FULL SILENCE. Only speak when you extract data.`;

// Function definitions for the agent
export const FUNCTION_DEFINITIONS = [
  {
    name: "save_screen_reading",
    description: "Save numeric reading extracted from a digital screen or monitor.",
    parameters: {
      type: "object",
      properties: {
        value1: {
          type: "number",
          description: "First (or top) significant number displayed",
        },
        value2: {
          type: "number",
          description: "Second (or bottom) significant number displayed",
        },
        value3: {
          type: "number",
          description: "Third number if available",
        },
        notes: {
          type: "string",
          description: "Optional notes about the reading",
        },
      },
      required: ["value1", "value2"],
    },
  },
  {
    name: "log_label_text",
    description: "Log text extracted from a label or bottle",
    parameters: {
      type: "object",
      properties: {
        item_name: {
          type: "string",
          description: "Name of the item extracted",
        },
        details: {
          type: "string",
          description: "Additional details extracted like quantity or dosage",
        },
      },
      required: ["item_name"],
    },
  },
  {
    name: "log_meal",
    description: "Log meal with nutritional analysis",
    parameters: {
      type: "object",
      properties: {
        foods: {
          type: "array",
          items: { type: "string" },
          description: "List of food items identified",
        },
        sodium_level: {
          type: "string",
          enum: ["low", "moderate", "high"],
          description: "Estimated sodium level",
        },
        notes: {
          type: "string",
          description: "Nutritional notes and recommendations",
        },
      },
      required: ["foods"],
    },
  },
  {
    name: "trigger_breathing_ui",
    description: "Trigger breathing exercise animation on the UI",
    parameters: {
      type: "object",
      properties: {
        duration_seconds: {
          type: "number",
          description: "Duration of breathing exercise in seconds",
        },
        pattern: {
          type: "string",
          enum: ["relaxing", "energizing", "sleep"],
          description: "Type of breathing pattern",
        },
        reason: {
          type: "string",
          description: "Why breathing exercise was triggered",
        },
      },
      required: ["duration_seconds"],
    },
  },
  {
    name: "play_audio_feedback",
    description: "Play audio feedback sound",
    parameters: {
      type: "object",
      properties: {
        sound: {
          type: "string",
          enum: ["success", "warning", "error", "calm"],
          description: "Type of audio feedback",
        },
      },
      required: ["sound"],
    },
  },
  {
    name: "detect_emotion",
    description: "Report the user's current emotional state detected from voice tone, facial expression, and words. Call this when you detect a significant or notable emotional change.",
    parameters: {
      type: "object",
      properties: {
        emotion: {
          type: "string",
          enum: ["happy", "calm", "anxious", "stressed", "confused", "frustrated", "sad", "neutral"],
          description: "The primary emotion detected from the user",
        },
        intensity: {
          type: "string",
          enum: ["low", "medium", "high"],
          description: "How strongly the emotion is expressed",
        },
        trigger: {
          type: "string",
          description: "What caused this emotional state (e.g., 'high BP reading', 'medication reminder', 'general health concern')",
        },
      },
      required: ["emotion", "intensity"],
    },
  },
];

// Get Gemini API client
export function getGeminiClient(): GoogleGenerativeAI | null {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY not configured");
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
}

// Configuration for Live API
export const LIVE_API_CONFIG = {
  model: "models/gemini-2.5-flash-native-audio-latest",
  generationConfig: {
    responseModalities: ["AUDIO"],
    speechConfig: {
      voiceConfig: {
        prebuiltVoiceConfig: {
          voiceName: "Aoede", // Warm, friendly voice
        },
      },
    },
  },
  systemInstruction: SYSTEM_INSTRUCTION,
  tools: [{ functionDeclarations: FUNCTION_DEFINITIONS }],
};

// WebSocket endpoint for Gemini Live API
export const GEMINI_LIVE_WS_URL = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent";
