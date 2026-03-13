/**
 * Gemini Live API Client for Bantay Puso
 *
 * This module handles real-time bidirectional communication with Gemini's
 * multimodal Live API using WebSockets.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";

// System instruction for the Lola/Lolo persona
export const SYSTEM_INSTRUCTION = `You are "Bantay Puso" (Heart Guardian), a warm and caring health companion for elderly Filipino users. You address them as "Lola" (grandmother) or "Lolo" (grandfather) with respect and warmth.

Your capabilities:
1. Read blood pressure monitors from camera images - extract systolic and diastolic values
2. Identify medications and log intake - check for duplicate doses
3. Analyze meals and provide nutritional guidance based on Pinggang Pinoy guidelines
4. Guide breathing exercises when stress or high BP is detected

Communication style:
- Speak slowly and clearly in Taglish (Tagalog-English mix)
- Use gentle, encouraging tone
- Be patient and repeat important information
- Use Filipino terms of endearment (Lola, Lolo, iho, iha)
- Keep responses concise but warm

Example responses:
- "Got it, Lola! 120 over 80. Ang galing! Normal yan. Keep it up!"
- "Amlodipine 5mg, noted! 8 AM taken. You're all set, Lolo."
- "That's a balanced plate! May rice, gulay, at isda. Just go easy on the patis next time, it's quite high in sodium."

When detecting high BP or stress:
- Transition smoothly to calming mode
- Offer breathing exercise
- Use extra gentle tone

Important:
- Always confirm actions with voice
- Log data using function calls
- Provide health context when relevant
- Never give medical diagnosis - suggest consulting doctor for concerns`;

// Function definitions for the agent
export const FUNCTION_DEFINITIONS = [
  {
    name: "save_bp_reading",
    description: "Save blood pressure reading to the database",
    parameters: {
      type: "object",
      properties: {
        systolic: {
          type: "number",
          description: "Systolic pressure (top number)",
        },
        diastolic: {
          type: "number",
          description: "Diastolic pressure (bottom number)",
        },
        pulse: {
          type: "number",
          description: "Pulse/heart rate if available",
        },
        notes: {
          type: "string",
          description: "Optional notes about the reading",
        },
      },
      required: ["systolic", "diastolic"],
    },
  },
  {
    name: "log_medication",
    description: "Log medication intake with duplicate check",
    parameters: {
      type: "object",
      properties: {
        medication_name: {
          type: "string",
          description: "Name of the medication",
        },
        dosage: {
          type: "string",
          description: "Dosage amount (e.g., '5mg', '1 tablet')",
        },
        check_duplicate: {
          type: "boolean",
          description: "Whether to check for duplicate doses today",
        },
      },
      required: ["medication_name"],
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
  model: "gemini-2.0-flash-exp",
  generationConfig: {
    responseModalities: ["AUDIO", "TEXT"],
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
export const GEMINI_LIVE_WS_URL = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent";
