// User and Profile Types
export interface UserProfile {
  id: string;
  name: string;
  age: number;
  conditions: HealthCondition[];
  medications: Medication[];
  preferred_language: "fil" | "en";
  caregiver_ids: string[];
  created_at: Date;
  updated_at: Date;
}

export type HealthCondition =
  | "hypertension"
  | "diabetes"
  | "heart_disease"
  | "kidney_disease"
  | "high_cholesterol"
  | "other";

export interface Medication {
  name: string;
  dosage: string;
  frequency: string; // e.g., "once daily", "twice daily"
  times: string[]; // e.g., ["08:00", "20:00"]
}

// BP Reading Types
export interface BpReading {
  id: string;
  user_id: string;
  systolic: number;
  diastolic: number;
  pulse?: number;
  timestamp: Date;
  notes?: string;
  photo_url?: string;
  created_at: Date;
}

export type BpCategory = "normal" | "elevated" | "high_stage1" | "high_stage2" | "crisis";

export function categorizeBp(systolic: number, diastolic: number): BpCategory {
  if (systolic >= 180 || diastolic >= 120) return "crisis";
  if (systolic >= 140 || diastolic >= 90) return "high_stage2";
  if (systolic >= 130 || diastolic >= 80) return "high_stage1";
  if (systolic >= 120 && diastolic < 80) return "elevated";
  return "normal";
}

// Medication Log Types
export interface MedicationLog {
  id: string;
  user_id: string;
  medication_name: string;
  dosage: string;
  taken_at: Date;
  photo_url?: string;
  duplicate_warning: boolean;
  notes?: string;
  created_at: Date;
}

// Meal Types
export interface Meal {
  id: string;
  user_id: string;
  foods: string[];
  photo_url: string;
  analyzed_at: Date;
  nutrition_notes: string;
  sodium_level: SodiumLevel;
  fat_level: "low" | "moderate" | "high";
  calories_estimate?: number;
  created_at: Date;
}

export type SodiumLevel = "low" | "moderate" | "high";

// Breathing Session Types
export interface BreathingSession {
  id: string;
  user_id: string;
  triggered_by: string | "manual"; // bp_reading_id or "manual"
  duration_seconds: number;
  pattern: BreathingPattern;
  completed: boolean;
  started_at: Date;
  ended_at?: Date;
}

export interface BreathingPattern {
  inhale_seconds: number;
  hold_seconds: number;
  exhale_seconds: number;
  cycles: number;
}

// Caregiver Types
export interface Caregiver {
  id: string;
  user_id: string; // Linked elderly user
  name: string;
  email: string;
  relationship: "son" | "daughter" | "spouse" | "sibling" | "other";
  notification_preferences: NotificationPreferences;
  created_at: Date;
}

export interface NotificationPreferences {
  bp_alerts: boolean;
  medication_reminders: boolean;
  meal_logs: boolean;
  missed_medications: boolean;
  critical_alerts: boolean;
}

// Health Guidelines (RAG)
export interface HealthGuideline {
  id: string;
  title: string;
  content: string;
  category: "doh" | "pinggang_pinoy" | "fnri" | "who";
  tags: string[];
  embedding?: number[];
  source_url: string;
  created_at: Date;
}

// Gemini Live API Types
export interface GeminiLiveConfig {
  model: "gemini-2.0-flash-exp";
  responseModalities: ("AUDIO" | "TEXT")[];
  speechConfig?: {
    voiceConfig?: {
      prebuiltVoiceConfig?: {
        voiceName: string;
      };
    };
  };
}

export interface GeminiFunctionCall {
  name: string;
  args: Record<string, unknown>;
}

export interface GeminiToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, {
      type: string;
      description: string;
      enum?: string[];
    }>;
    required: string[];
  };
}

// Agent State Types
export type AgentMode =
  | "idle"
  | "listening"
  | "processing"
  | "speaking"
  | "scanning_bp"
  | "scanning_med"
  | "scanning_food"
  | "breathing_guide";

export interface AgentState {
  mode: AgentMode;
  is_connected: boolean;
  last_transcript?: string;
  last_response?: string;
  error?: string;
}

// Alert Types
export interface HealthAlert {
  id: string;
  user_id: string;
  type: "bp_critical" | "bp_high" | "medication_missed" | "medication_duplicate";
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  message: string;
  data: Record<string, unknown>;
  read: boolean;
  resolved: boolean;
  created_at: Date;
  resolved_at?: Date;
}
