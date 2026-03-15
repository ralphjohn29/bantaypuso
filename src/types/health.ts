/**
 * TypeScript types for Bantay Puso health data
 */

// Blood Pressure Reading
export interface BpReading {
  id: string;
  systolic: number;
  diastolic: number;
  pulse?: number;
  notes?: string;
  category: "normal" | "low" | "high" | "critical_low" | "critical_high";
  timestamp: Date;
}

// Medication Log
export interface MedicationLog {
  id: string;
  medication_name: string;
  dosage: string;
  taken_at: Date;
  duplicate_warning: boolean;
}

// Meal Log
export interface MealLog {
  id: string;
  foods: string[];
  sodium_level: "low" | "moderate" | "high";
  notes?: string;
  analyzed_at: Date;
  nutrition_tips: string[];
}

// Breathing Session
export interface BreathingSession {
  id: string;
  started_at: Date;
  duration_seconds: number;
  pattern: "4-7-8" | "box";
}

// User Profile
export interface UserProfile {
  id: string;
  name: string;
  age: number;
  conditions: string[];
  medications: Medication[];
  preferred_language: "fil" | "en";
  created_at: Date;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
}

// Caregiver
export interface Caregiver {
  id: string;
  user_id: string; // Linked elderly user
  relationship: "son" | "daughter" | "spouse" | "other";
  notification_preferences: {
    high_bp: boolean;
    low_bp: boolean;
    missed_medication: boolean;
    high_sodium_meal: boolean;
  };
}

// Notification
export interface Notification {
  id: string;
  user_id: string;
  message: string;
  priority: "low" | "medium" | "high";
  created_at: Date;
  read: boolean;
}

// Gemini Live API Types
export interface GeminiLiveConfig {
  model: string;
  generationConfig: {
    responseModalities: ("AUDIO" | "TEXT")[];
    speechConfig?: {
      voiceConfig?: {
        prebuiltVoiceConfig: {
          voiceName: string;
        };
      };
    };
  };
  systemInstruction?: string;
}

export interface GeminiLiveMessage {
  type: "text" | "audio" | "image" | "function_call" | "function_response";
  content?: string | ArrayBuffer;
  functionCall?: {
    name: string;
    args: Record<string, unknown>;
  };
  functionResponse?: {
    name: string;
    response: Record<string, unknown>;
  };
}

// ADK Agent Connection State
export type ConnectionState = "disconnected" | "connecting" | "connected" | "error";

export interface AgentConnection {
  state: ConnectionState;
  error?: string;
  sendMessage: (message: GeminiLiveMessage) => void;
  disconnect: () => void;
}
