# 🩺 Bantay Puso

> **Gemini Live Agent Challenge 2026 Submission**
> **Track:** Live Agents 🗣️

---

## 🏆 Competition Context

**Hackathon:** [Gemini Live Agent Challenge](https://geminiliveagentchallenge.devpost.com/)
**Category:** Live Agents — Real-time Interaction (Audio/Vision)
**Goal:** Redefine interaction from static chatbots to immersive, real-time experiences

### Judging Criteria Alignment

| Criteria | Weight | Bantay Puso Strength |
|----------|--------|----------------------|
| **Innovation & Multimodal UX** | 40% | Voice-first elderly interaction, vision-based health logging, culturally-adapted "Lola/Lolo" persona |
| **Technical Implementation** | 30% | Gemini Live API + ADK, Cloud Run backend, Firestore real-time sync |
| **Demo & Presentation** | 30% | Clear problem (elderly health tracking), visual architecture, live demo of multimodal features |

---

## 📋 Project Overview

**Bantay Puso** (Tagalog: *"Heart Guardian"*) is an assistive health monitoring application designed specifically for elderly Filipinos. It leverages Google's **Gemini Multimodal Live API** to provide real-time, voice-first interactions with vision capabilities — making health tracking accessible, intuitive, and culturally relevant.

### The Problem
- **Elderly Filipinos** struggle with manual health app inputs (small text, complex UIs)
- **Busy professionals** with cardiovascular disease don't have time for manual data entry
- Blood pressure monitors require reading and typing numbers — difficult for seniors, tedious for workers
- Medication adherence is a major issue — missed doses and double-dosing affects all age groups
- Caregivers (often overseas OFWs) and doctors need visibility into their loved one's/patient's health

### The Solution
A **frictionless, multimodal AI companion** that **breaks the text-box paradigm**:
- 👀 **Sees** — BP monitors, pills, food plates via camera (works even upside-down)
- 👂 **Hears** — Natural Filipino speech, understands context
- 🗣️ **Speaks** — Warm, culturally-adapted voice responses
- ☁️ **Syncs** — Real-time caregiver dashboard via Firestore
- ⏱️ **Saves Time** — 5-second logging vs. 2+ minutes manual entry

### Target Users

| User Segment | Description | Primary Need |
|--------------|-------------|--------------|
| **Elderly Patients** | Filipinos 60+ with cardiovascular conditions | Zero-typing, camera-only logging, voice feedback |
| **Working Professionals** | Busy individuals with CVD/hypertension | Frictionless 5-second logging, hands-free |
| **Family Caregivers** | Local & overseas OFWs (10M+ Filipinos) | Real-time health visibility from anywhere |
| **Healthcare Providers** | Doctors, nurses, health workers | Better diagnostic data for accurate treatment |

### Key Differentiators (Why We Win)
1. **Breaking the Text Box** — Zero typing required, pure multimodal interaction
2. **Baliktad-Proof** — Works even if BP monitor is upside-down or sideways
3. **Dual Audience** — Serves both elderly (tech barrier) AND busy professionals (time barrier)
4. **Distinct Persona** — Culturally-adapted Filipino warmth and respect
5. **Real-world Impact** — Solves an actual healthcare crisis affecting millions
6. **Live & Context-Aware** — Interruption-capable, remembers conversation context
7. **Grounded Responses** — Health advice grounded in DOH/Pinggang Pinoy guidelines
8. **Caregiver & Doctor Access** — Real-time visibility for families and healthcare providers

---

## 🛠️ Technology Stack

### Stack Decision: Next.js + React

We chose **Next.js 15 with React 19** for the following reasons:

| Factor | Next.js Advantage |
|--------|-------------------|
| **Development Speed** | Fastest path to production for hackathons |
| **Cloud Run Deployment** | Native support via `@cloudrun/next` adapter |
| **Gemini Live API** | Full JavaScript/TypeScript SDK support via WebSockets |
| **PWA Support** | Installable on mobile devices like a native app |
| **API Routes** | Backend functionality in same codebase |
| **Real-time** | Easy WebSocket integration for Gemini Live |

### Full Stack Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           TECHNOLOGY STACK                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  🖥️ FRONTEND (Next.js 15 App Router)                                       │
│  ├── Next.js 15.2+ (App Router)                                            │
│  ├── React 19                                                              │
│  ├── TypeScript 5.7+                                                       │
│  ├── Tailwind CSS 4.0                                                      │
│  ├── next-pwa (Installable PWA)                                            │
│  └── Radix UI / shadcn/ui (Accessible components)                          │
│                                                                             │
│  🔌 GEMINI LIVE API                                                        │
│  ├── @google/generative-ai (Google GenAI SDK)                              │
│  ├── WebSocket (Native browser API)                                        │
│  └── Real-time audio/video streaming                                       │
│                                                                             │
│  ☁️ GOOGLE CLOUD (Backend + Hosting)                                       │
│  ├── Google Cloud Run (Next.js deployment)                                 │
│  ├── Cloud Firestore (Real-time database)                                  │
│  ├── Firebase Auth (Authentication)                                        │
│  └── Cloud Storage (Image uploads)                                         │
│                                                                             │
│  🛠️ DEVELOPMENT TOOLS                                                      │
│  ├── pnpm (Package manager - faster than npm)                              │
│  ├── ESLint + Prettier                                                     │
│  ├── Vitest (Testing)                                                      │
│  └── Terraform (IaC for bonus points)                                      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Core Dependencies

```json
{
  "dependencies": {
    "next": "^15.2.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@google/generative-ai": "^0.21.0",
    "firebase": "^11.0.0",
    "@radix-ui/react-dialog": "^1.1.0",
    "@radix-ui/react-progress": "^1.1.0",
    "tailwindcss": "^4.0.0",
    "clsx": "^2.1.0",
    "lucide-react": "^0.460.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "vitest": "^2.1.0",
    "eslint": "^9.0.0",
    "prettier": "^3.4.0"
  }
}
```

### Gemini Live API Implementation

The Gemini Live API enables **real-time bidirectional communication** for audio and video streaming using WebSockets.

```typescript
// lib/gemini/client.ts - Gemini Live API Connection
import { GoogleGenAI, LiveSession } from '@google/generative-ai';

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// System instruction for health companion persona
const SYSTEM_INSTRUCTION = `
You are "Bantay Puso" (Heart Guardian), a warm and caring health companion
for Filipinos managing cardiovascular disease. You adapt your persona based
on the user:

- For elderly users: Address them as "Lola" (grandmother) or "Lolo" (grandfather)
- For younger/busy users: Address them respectfully as "Po" with a more efficient tone

Your capabilities:
1. Read blood pressure monitors from camera images (even upside-down or sideways)
2. Identify medications and log intake
3. Analyze meals and provide nutritional guidance based on Pinggang Pinoy
4. Guide breathing exercises when stress is detected

Communication style:
- Speak clearly in Taglish (Tagalog-English mix)
- Use gentle, encouraging tone (warmer for elderly, efficient for busy users)
- Keep responses concise
- Confirm actions before and after completing them
- Show care and empathy in every interaction

Example responses:
- "Got it, 120 over 80. Magaling! Your pressure is excellent today."
- "Amlodipine 5mg, logged na. Take care!"
`;

// Function definitions for agent
const TOOLS = [
  {
    name: 'save_bp_reading',
    description: 'Save blood pressure reading to database',
    parameters: {
      type: 'object',
      properties: {
        systolic: { type: 'number', description: 'Systolic pressure (top number)' },
        diastolic: { type: 'number', description: 'Diastolic pressure (bottom number)' },
        pulse: { type: 'number', description: 'Pulse/heart rate if available' }
      },
      required: ['systolic', 'diastolic']
    }
  },
  {
    name: 'log_medication',
    description: 'Log medication intake and check for duplicates',
    parameters: {
      type: 'object',
      properties: {
        medication_name: { type: 'string' },
        dosage: { type: 'string' },
        check_duplicate: { type: 'boolean', default: true }
      },
      required: ['medication_name']
    }
  },
  {
    name: 'log_meal',
    description: 'Log meal with nutritional analysis',
    parameters: {
      type: 'object',
      properties: {
        foods: { type: 'array', items: { type: 'string' } },
        sodium_level: { type: 'string', enum: ['low', 'moderate', 'high'] },
        notes: { type: 'string' }
      },
      required: ['foods']
    }
  },
  {
    name: 'trigger_breathing_ui',
    description: 'Trigger breathing exercise animation on frontend',
    parameters: {
      type: 'object',
      properties: {
        duration_seconds: { type: 'number', default: 60 },
        pattern: { type: 'string', enum: ['4-7-8', 'box', 'simple'], default: 'simple' }
      }
    }
  }
];

export async function createLiveSession(): Promise<LiveSession> {
  const session = await genAI.live.connect({
    model: 'gemini-2.0-flash-live-001',
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        languageCode: 'fil-PH', // Filipino language
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Aoede' }
        }
      },
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      tools: [{ functionDeclarations: TOOLS }]
    }
  });

  return session;
}
```

```typescript
// hooks/useGeminiLive.ts - React Hook for Gemini Live
import { useEffect, useRef, useState } from 'react';
import { createLiveSession, LiveSession } from '@/lib/gemini/client';

export function useGeminiLive() {
  const sessionRef = useRef<LiveSession | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    async function init() {
      sessionRef.current = await createLiveSession();
      setIsConnected(true);

      // Listen for responses
      sessionRef.current.on('response', (response) => {
        // Handle audio response
        if (response.audio) {
          playAudio(response.audio);
        }
        // Handle function calls
        if (response.functionCall) {
          handleFunctionCall(response.functionCall);
        }
      });
    }

    init();

    return () => {
      sessionRef.current?.close();
    };
  }, []);

  const sendAudioChunk = async (audioData: Int16Array) => {
    if (sessionRef.current && isConnected) {
      await sessionRef.current.send({
        audio: { data: audioData, mimeType: 'audio/pcm;rate=16000' }
      });
    }
  };

  const sendVideoFrame = async (imageData: string) => {
    if (sessionRef.current && isConnected) {
      await sessionRef.current.send({
        image: { data: imageData, mimeType: 'image/jpeg' }
      });
    }
  };

  return { isConnected, isListening, sendAudioChunk, sendVideoFrame };
}
```

---

| Requirement | Our Implementation | Status |
|-------------|-------------------|--------|
| Gemini Model | Gemini 2.0 Flash (Live API) | ✅ |
| Google GenAI SDK | `@google/generative-ai` npm package | ✅ |
| Google Cloud Service | Cloud Run + Firestore + Firebase Auth | ✅ |
| Backend on Google Cloud | Next.js deployed to Cloud Run | ✅ |

---

## 🎯 Core Features

### Feature 1: Baliktad-Proof BP Scanner
**Vision + Voice | Solves: Manual data entry difficulty**

| Aspect | Details |
|--------|---------|
| **Problem** | Elderly users can't read small BP monitor displays or type numbers accurately |
| **Solution** | Hold monitor to camera — AI extracts readings regardless of orientation (upside down, sideways) |
| **Multimodal** | Vision (camera stream) + Voice (real-time feedback) |
| **Agent Behavior** | "Sees" the monitor, reads numbers, saves to cloud, speaks confirmation |
| **Live Quality** | Real-time processing, interruptible, context-aware |

**Voice Response Example:**
> *"Got it, Lola. 120 over 80. Your pressure is excellent today! Keep it up!"*

**Technical Flow:**
```
Camera Stream → Gemini Live API (Video Frame Processing)
    → Extract Systolic/Diastolic Values
    → Function Call: save_bp_reading(systolic, diastolic, timestamp)
    → Firestore Write
    → Voice Response Synthesis
```

---

### Feature 2: Pill Identifier & Medication Logger
**Vision + Logging | Solves: Medication adherence**

| Aspect | Details |
|--------|---------|
| **Problem** | Double-dosing and missed medications are common among elderly patients |
| **Solution** | Show blister pack/pill to camera — AI identifies and logs intake |
| **Multimodal** | Vision (pill recognition) + Voice (confirmation + safety check) |
| **Agent Behavior** | Recognizes medication, checks for duplicates, logs with timestamp |
| **Grounding** | Philippine FDA drug database for accurate identification |

**Voice Response Examples:**
> *"Amlodipine 5mg, logged at 8 AM. You're all set, Lolo!"*
> *"Careful, Lola. You already took Metformin this morning at 7 AM. Please check with your doctor before taking another."*

**Technical Flow:**
```
Camera Stream → Gemini Vision → Pill/Medication Recognition
    → Function Call: check_duplicate(medication_name, date)
    → Function Call: log_medication(medication, timestamp)
    → Firestore Write
    → Voice Confirmation + Safety Alert (if duplicate detected)
```

---

### Feature 3: Plate Minder (Nutrition Analyzer)
**Vision + RAG | Solves: Dietary monitoring for hypertension/diabetes**

| Aspect | Details |
|--------|---------|
| **Problem** | Elderly users need dietary guidance but find tracking tedious |
| **Solution** | Photograph meal before eating — AI analyzes nutrition and provides gentle coaching |
| **Multimodal** | Vision (food recognition) + Voice (dietary advice) |
| **Agent Behavior** | Identifies foods, queries health guidelines, provides culturally-relevant advice |
| **Grounding** | Philippine DOH + Pinggang Pinoy guidelines (RAG-enabled) |

**Voice Response Example:**
> *"That's a balanced plate, Lola! We have rice, vegetables, and fish. Just a tip — maybe go easy on the patis next time, it's quite high in sodium. But overall, magaling! (Great job!)"*

**Technical Flow:**
```
Camera Image → Gemini Vision → Food Classification
    → RAG Query: QueryEmbedding(food_items) → DOH/Pinggang Pinoy Guidelines
    → Nutrition Analysis + Sodium/Fat Assessment
    → Function Call: log_meal(foods, nutrition_notes)
    → Firestore Write
    → Voice Coaching (culturally-adapted)
```

---

### Feature 4: Breathing Guide
**Audio + UI Trigger | Solves: Stress/anxiety from high readings**

| Aspect | Details |
|--------|---------|
| **Trigger** | High BP reading or elevated heart rate detected |
| **Solution** | Agent smoothly transitions to calming breathing exercise mode |
| **Multimodal** | Voice (guided counting) + UI (animated visual guide) |
| **Agent Behavior** | Detects stress, initiates exercise, counts breaths, monitors completion |
| **Live Quality** | Seamless transition, interruptible, calming tone modulation |

**Voice Response Example:**
> *"Let's take a slow breath together, Lola. Inhale... 2... 3... 4... Hold... Now exhale slowly... 2... 3... 4... 5... 6... That's it. You're doing great."*

**Technical Flow:**
```
High BP/HR Detection → Function Call: trigger_breathing_ui(duration, pattern)
    → Frontend: Display Wind Animation (Inhale/Exhale)
    → Voice: Guided Breathing Count
    → Completion Detection → Return to Normal Mode
    → Firestore: Log breathing_session
```

---

### Feature 5: Caregiver Dashboard
**Cloud Sync | Solves: Remote monitoring for family members**

| Aspect | Details |
|--------|---------|
| **Problem** | Overseas OFW caregivers lack visibility into loved one's health |
| **Solution** | Real-time web dashboard synced with Firestore data |
| **Multimodal** | N/A (Secondary interface) |
| **Data Sources** | BP readings, medication logs, meal history, breathing sessions |
| **Features** | Trend graphs, adherence calendars, alert notifications |

**Dashboard Views:**
| View | Description |
|------|-------------|
| 📊 **BP Trends** | Graph of readings over time with threshold alerts |
| 💊 **Medication Tracker** | Daily/weekly adherence calendar |
| 🍽️ **Meal History** | Food log with nutritional summaries |
| ⚠️ **Alert Center** | Critical readings requiring attention |
| 📍 **Activity Feed** | Real-time timeline of all interactions |

---

## 🗄️ Database Schema (Firestore)

```
firestore/
├── users/
│   └── {userId}/
│       ├── profile
│       │   ├── name: string
│       │   ├── age: number
│       │   ├── conditions: string[]        // e.g., ["hypertension", "diabetes"]
│       │   ├── medications: object[]       // [{name, dosage, frequency}]
│       │   ├── preferred_language: string  // "fil" | "en"
│       │   └── created_at: timestamp
│       │
│       ├── bp_readings/
│       │   └── {readingId}/
│       │       ├── systolic: number
│       │       ├── diastolic: number
│       │       ├── pulse: number (optional)
│       │       ├── timestamp: timestamp
│       │       ├── notes: string (optional)
│       │       └── photo_url: string (optional)
│       │
│       ├── medications/
│       │   └── {logId}/
│       │       ├── medication_name: string
│       │       ├── dosage: string
│       │       ├── taken_at: timestamp
│       │       ├── photo_url: string (optional)
│       │       └── duplicate_warning: boolean
│       │
│       ├── meals/
│       │   └── {mealId}/
│       │       ├── foods: string[]
│       │       ├── photo_url: string
│       │       ├── analyzed_at: timestamp
│       │       ├── nutrition_notes: string
│       │       └── sodium_level: string    // "low" | "moderate" | "high"
│       │
│       └── breathing_sessions/
│           └── {sessionId}/
│               ├── triggered_by: string    // bp_reading_id | manual
│               ├── duration_seconds: number
│               ├── completed: boolean
│               └── started_at: timestamp
│
├── caregivers/
│   └── {caregiverId}/
│       ├── user_id: string                 // linked elderly user
│       ├── relationship: string            // "son" | "daughter" | "spouse" | "other"
│       ├── notification_preferences: object
│       └── created_at: timestamp
│
└── health_guidelines/                      // RAG knowledge base
    └── {guidelineId}/
        ├── title: string
        ├── content: string
        ├── category: string                // "doh" | "pinggang_pinoy"
        ├── embedding: vector[]
        └── source_url: string
```

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           BANTAY PUSO ARCHITECTURE                               │
│                        (Next.js 15 on Google Cloud Run)                          │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT DEVICES                                      │
│  ┌─────────────────────┐        ┌─────────────────────┐                        │
│  │   📱 ELDERLY USER   │        │   💻 CAREGIVER      │                        │
│  │   (Mobile/Tablet)   │        │   (Desktop/Mobile)  │                        │
│  │  ┌───────────────┐  │        │  ┌───────────────┐  │                        │
│  │  │ 📷 Camera     │  │        │  │ 📊 Dashboard  │  │                        │
│  │  │ 🎤 Microphone │  │        │  │ 📈 Charts     │  │                        │
│  │  │ 🔊 Speaker    │  │        │  │ 🔔 Alerts     │  │                        │
│  │  └───────────────┘  │        │  └───────────────┘  │                        │
│  └──────────┬──────────┘        └──────────┬──────────┘                        │
└─────────────┼──────────────────────────────┼────────────────────────────────────┘
              │                              │
              │ HTTPS / WSS                  │ HTTPS
              ▼                              ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                     NEXT.JS 15 APP (App Router)                                  │
│                        Google Cloud Run Hosting                                  │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │                              /app (Routes)                                 │  │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐           │  │
│  │  │  (elderly)/     │  │  (caregiver)/   │  │  api/           │           │  │
│  │  │  ├── scan       │  │  ├── dashboard  │  │  ├── gemini/*   │           │  │
│  │  │  ├── meds       │  │  ├── bp-trends  │  │  └── webhooks/* │           │  │
│  │  │  ├── food       │  │  ├── medications│  │                 │           │  │
│  │  │  └── breathing  │  │  └── alerts     │  │                 │           │  │
│  │  └─────────────────┘  └─────────────────┘  └─────────────────┘           │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │                           COMPONENTS                                       │  │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐         │  │
│  │  │CameraStream │ │VoiceButton  │ │BreathingAnim│ │BPChart     │         │  │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘         │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────────────────────┐  │
│  │                              HOOKS                                         │  │
│  │  ┌───────────────────┐  ┌───────────────────┐  ┌───────────────────┐     │  │
│  │  │ useGeminiLive()   │  │ useAudioStream()  │  │ useFirestore()    │     │  │
│  │  │ - WebSocket conn  │  │ - Mic capture     │  │ - Real-time sync  │     │  │
│  │  │ - Audio streaming │  │ - Speaker output  │  │ - CRUD operations │     │  │
│  │  └───────────────────┘  └───────────────────┘  └───────────────────┘     │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
              │                                           │
              │ WebSocket                                  │ Firebase SDK
              ▼                                           ▼
┌─────────────────────────────────┐     ┌─────────────────────────────────────────┐
│      GEMINI LIVE API            │     │         GOOGLE CLOUD FIRESTORE           │
│      (WebSockets)               │     │                                         │
│  ┌───────────────────────────┐  │     │  ┌─────────────────────────────────┐    │
│  │  👁️ Vision Processing    │  │     │  │  👤 users/{userId}              │    │
│  │  - Frame analysis         │  │     │  │     ├── profile                 │    │
│  │  - BP extraction          │  │     │  │     ├── bp_readings/           │    │
│  │  - Food recognition       │  │     │  │     ├── medications/           │    │
│  │  - Pill identification    │  │     │  │     ├── meals/                 │    │
│  └───────────────────────────┘  │     │  │     └── breathing_sessions/    │    │
│  ┌───────────────────────────┐  │     │  └─────────────────────────────────┘    │
│  │  🎤 Audio Processing     │  │     │  ┌─────────────────────────────────┐    │
│  │  - Speech-to-text        │  │     │  │  👨‍👩‍👧 caregivers/{cgId}           │    │
│  │  - Text-to-speech        │  │     │  │     └── user_id (linked)        │    │
│  │  - Real-time streaming   │  │     │  └─────────────────────────────────┘    │
│  └───────────────────────────┘  │     │  ┌─────────────────────────────────┐    │
│  ┌───────────────────────────┐  │     │  │  📚 health_guidelines/          │    │
│  │  🤖 AGENT LOGIC          │  │     │  │     └── DOH/Pinggang Pinoy RAG  │    │
│  │  - Lola/Lolo persona     │  │     │  └─────────────────────────────────┘    │
│  │  - Context management    │  │     │                                         │
│  │  - Function calling      │  │     │  ⚡ Real-time sync via onSnapshot()     │
│  │  - Grounding (RAG)       │  │     │                                         │
│  └───────────────────────────┘  │     └─────────────────────────────────────────┘
└─────────────────────────────────┘
              │
              │ Function Calls
              ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          FUNCTION DEFINITIONS                                    │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐│
│  │ save_bp()      │  │ log_med()      │  │ log_meal()     │  │ trigger_ui()   ││
│  │ - Validate BP  │  │ - Check dupes  │  │ - Analyze food │  │ - Breathing    ││
│  │ - Save to FS   │  │ - Save to FS   │  │ - Save to FS   │  │ - Animation    ││
│  └────────────────┘  └────────────────┘  └────────────────┘  └────────────────┘│
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                              DATA FLOW SUMMARY                                   │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│  1. USER SPEAKS/SHOWS CAMERA → useGeminiLive() → Gemini Live API               │
│  2. GEMINI PROCESSES → Function Call (e.g., save_bp)                            │
│  3. FUNCTION HANDLER → Firestore Write                                          │
│  4. FIRESTORE onSnapshot() → Real-time UI Update                                │
│  5. CAREGIVER DASHBOARD → Sees changes instantly                               │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Security & Privacy

| Aspect | Implementation |
|--------|----------------|
| **Encryption** | Firestore encryption at rest + HTTPS transmission |
| **Authentication** | Firebase Auth with role-based access (elderly vs caregiver) |
| **Data Ownership** | Users control their own health data |
| **HIPAA Awareness** | Health data handling follows best practices |
| **Access Control** | Caregivers can only view data for linked users |

---

## 📁 Project Structure

```
bantaypuso/                                  # Next.js 15 Monorepo
├── src/
│   ├── app/                                 # Next.js App Router
│   │   ├── layout.tsx                       # Root layout with providers
│   │   ├── page.tsx                         # Landing page
│   │   ├── globals.css                      # Tailwind + global styles
│   │   │
│   │   ├── (elderly)/                       # Elderly user routes (grouped)
│   │   │   ├── layout.tsx                   # Elderly-focused layout
│   │   │   ├── page.tsx                     # Main elderly interface
│   │   │   ├── scan/
│   │   │   │   └── page.tsx                 # BP Scanner page
│   │   │   ├── meds/
│   │   │   │   └── page.tsx                 # Medication logger
│   │   │   ├── food/
│   │   │   │   └── page.tsx                 # Plate Minder
│   │   │   └── breathing/
│   │   │       └── page.tsx                 # Breathing Guide
│   │   │
│   │   ├── (caregiver)/                     # Caregiver routes (grouped)
│   │   │   ├── layout.tsx                   # Dashboard layout
│   │   │   ├── page.tsx                     # Dashboard overview
│   │   │   ├── bp-trends/
│   │   │   │   └── page.tsx                 # BP trend graphs
│   │   │   ├── medications/
│   │   │   │   └── page.tsx                 # Med adherence
│   │   │   ├── meals/
│   │   │   │   └── page.tsx                 # Meal history
│   │   │   └── alerts/
│   │   │       └── page.tsx                 # Alert center
│   │   │
│   │   └── api/                             # API Routes (Cloud Run)
│   │       ├── gemini/
│   │       │   └── route.ts                 # Gemini Live WebSocket proxy
│   │       ├── health/
│   │       │   └── route.ts                 # Health check endpoint
│   │       └── webhooks/
│   │           └── route.ts                 # Firestore webhooks
│   │
│   ├── components/
│   │   ├── ui/                              # Base UI components (shadcn)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   └── progress.tsx
│   │   │
│   │   ├── camera/                          # Camera components
│   │   │   ├── CameraStream.tsx             # Video stream capture
│   │   │   ├── CameraPermissions.tsx        # Permission handler
│   │   │   └── FrameCapture.tsx             # Screenshot utility
│   │   │
│   │   ├── voice/                           # Voice components
│   │   │   ├── VoiceIndicator.tsx           # Audio visualization
│   │   │   ├── VoiceButton.tsx              # Push-to-talk button
│   │   │   └── TranscriptDisplay.tsx        # Live transcript
│   │   │
│   │   ├── breathing/                       # Breathing guide
│   │   │   ├── BreathingAnimation.tsx       # Wind animation
│   │   │   └── BreathingTimer.tsx           # Timer display
│   │   │
│   │   ├── dashboard/                       # Caregiver dashboard
│   │   │   ├── BPTrendsChart.tsx            # BP graph
│   │   │   ├── MedAdherenceCalendar.tsx     # Calendar view
│   │   │   ├── MealHistoryList.tsx          # Meal log
│   │   │   └── AlertNotifications.tsx       # Alert feed
│   │   │
│   │   └── layout/                          # Layout components
│   │       ├── Navbar.tsx
│   │       ├── Sidebar.tsx
│   │       └── Footer.tsx
│   │
│   ├── hooks/                               # Custom React hooks
│   │   ├── useGeminiLive.ts                 # Gemini Live API connection
│   │   ├── useAudioStream.ts                # Audio capture/playback
│   │   ├── useCamera.ts                     # Camera stream management
│   │   ├── useFirestore.ts                  # Firestore real-time sync
│   │   └── useAuth.ts                       # Firebase authentication
│   │
│   ├── lib/                                 # Utilities & configurations
│   │   ├── gemini/
│   │   │   ├── client.ts                    # Gemini client setup
│   │   │   ├── agent.ts                     # Agent configuration
│   │   │   ├── tools.ts                     # Function definitions
│   │   │   └── persona.ts                   # Lola/Lolo persona
│   │   │
│   │   ├── firebase/
│   │   │   ├── client.ts                    # Firebase client config
│   │   │   ├── admin.ts                     # Firebase admin (server)
│   │   │   └── firestore.ts                 # Firestore helpers
│   │   │
│   │   ├── rag/
│   │   │   ├── embeddings.ts                # Vector embeddings
│   │   │   └── guidelines.ts                # DOH/Pinggang Pinoy RAG
│   │   │
│   │   └── utils/
│   │       ├── cn.ts                        # Class name utility
│   │       ├── date.ts                      # Date formatting
│   │       └── constants.ts                 # App constants
│   │
│   ├── types/                               # TypeScript types
│   │   ├── gemini.ts                        # Gemini API types
│   │   ├── firestore.ts                     # Firestore document types
│   │   └── user.ts                          # User profile types
│   │
│   └── styles/
│       └── animations.ts                    # Framer Motion variants
│
├── public/                                  # Static assets
│   ├── icons/                               # PWA icons
│   ├── sounds/                              # Audio feedback
│   │   ├── start-listening.mp3
│   │   └── stop-listening.mp3
│   └── manifest.json                        # PWA manifest
│
├── firebase/                                # Firebase config
│   ├── firestore.rules                      # Security rules
│   ├── firestore.indexes.json               # Query indexes
│   └── firebase.json                        # Firebase config
│
├── infrastructure/                          # IaC (Bonus Points!)
│   ├── terraform/
│   │   ├── main.tf                          # Cloud Run + Firestore
│   │   ├── variables.tf
│   │   └── outputs.tf
│   └── cloudbuild.yaml                      # CI/CD pipeline
│
├── docs/                                    # Documentation
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── API.md
│   └── bantay-puso-document.md
│
├── demo/                                    # Hackathon submission
│   ├── demo-video.mp4                       # <4 min demo
│   ├── architecture-diagram.png             # Visual architecture
│   └── gcp-deployment-proof.mp4             # Cloud Run proof
│
├── next.config.ts                           # Next.js 15 config
├── tailwind.config.ts                       # Tailwind CSS config
├── tsconfig.json                            # TypeScript config
├── package.json                             # Dependencies
├── README.md                                # Submission README
└── .env.example                             # Environment template
```

---

## 📦 Submission Checklist

### Required Deliverables
| Item | Status | Notes |
|------|--------|-------|
| 📃 Text Description | ⬜ | Project summary, features, tech stack, learnings |
| 👨‍💻 Public Code Repo | ⬜ | GitHub with README + spin-up instructions |
| 🖥️ GCP Deployment Proof | ⬜ | Screen recording or code showing GCP usage |
| 🏗️ Architecture Diagram | ⬜ | Visual system representation |
| 📹 Demo Video (<4 min) | ⬜ | Real-time multimodal features, no mockups |

### Bonus Points Opportunities
| Item | Status | Notes |
|------|--------|-------|
| 📝 Blog/Video Content | ⬜ | How it was built, #GeminiLiveAgentChallenge |
| 🤖 Automated Deployment | ⬜ | Terraform/scripts in repo |
| 👥 GDG Membership | ⬜ | Google Developer Group signup |

---

## 🚀 Development Roadmap

### Phase 1: MVP (Hackathon Scope)
- [ ] Next.js 15 project setup with TypeScript
- [ ] Gemini Live API WebSocket connection
- [ ] BP Scanner with vision extraction
- [ ] Basic medication logging
- [ ] Voice response system
- [ ] Firestore integration
- [ ] Cloud Run deployment

### Phase 2: Enhanced Features
- [ ] Pill Identifier with PH drug database
- [ ] Plate Minder with RAG (DOH/Pinggang Pinoy)
- [ ] Breathing Guide with UI animations
- [ ] Basic caregiver dashboard
- [ ] Filipino language optimization

### Phase 3: Production Ready
- [ ] Multi-language support (Tagalog/Filipino)
- [ ] Push notifications for caregivers
- [ ] Offline mode support
- [ ] Performance optimization
- [ ] Security hardening

### Phase 4: Scale (Post-Hackathon)
- [ ] Partnership with PH health providers
- [ ] Integration with hospital systems
- [ ] Wearable device sync
- [ ] AI health predictions

---

## 🚀 Quick Start

### Prerequisites
```bash
# Verify Node.js 18+ is installed
node --version  # Should be 18.x or higher

# Verify npm is installed
npm --version
```

### Create Next.js Project
```bash
# Create Next.js 15 app with TypeScript
npx create-next-app@latest bantaypuso --typescript --tailwind --eslint --app --src-dir

# Navigate to project
cd bantaypuso

# Install dependencies
npm install @google/generative-ai firebase framer-motion clsx lucide-react

# Install dev dependencies
npm install -D @types/node
```

### Environment Setup
```bash
# Create .env.local
cat > .env.local << EOF
# Google AI
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
EOF
```

### Run Development Server
```bash
npm run dev
# Open http://localhost:3000
```

### Deploy to Cloud Run
```bash
# Build the container
gcloud run deploy bantaypuso \
  --source . \
  --platform managed \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=$GEMINI_API_KEY
```

---

## 🎥 Demo Script Outline (<4 minutes)

| Time | Section | Content |
|------|---------|---------|
| 0:00-0:30 | Hook | "Meet Lola Maria, 72, who struggles with health apps..." |
| 0:30-1:30 | BP Scanner | Show holding monitor → AI reads → Voice confirms |
| 1:30-2:30 | Pill Logger | Show medication → AI identifies → Safety check demo |
| 2:30-3:30 | Plate Minder | Show meal → Nutrition analysis → Culturally-adapted advice |
| 3:30-4:00 | Close | Caregiver dashboard + impact statement |

---

## ☁️ Google Cloud Project Configuration

### Current Setup
```
Project ID:    bantay-puso
Account:       ralphjohn292@gmail.com
Status:        ACTIVE
Region:        asia-southeast1 (recommended for PH users)
```

### Required APIs to Enable
```bash
# Enable required Google Cloud APIs
gcloud services enable \
  run.googleapis.com \
  firestore.googleapis.com \
  firebase.googleapis.com \
  aiplatform.googleapis.com \
  secretmanager.googleapis.com
```

### Gemini API Setup
1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Create an API key for Gemini
3. Store in Secret Manager or `.env.local`

### Firebase Setup
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in project
firebase init

# Select: Firestore, Hosting, Emulators
```

### Firestore Security Rules
```javascript
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // Subcollections inherit user access
      match /{subcollection}/{doc} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }

    // Caregivers can read linked user's data
    match /caregivers/{caregiverId} {
      allow read, write: if request.auth != null && request.auth.uid == caregiverId;
    }

    // Health guidelines are public read
    match /health_guidelines/{doc} {
      allow read: if true;
      allow write: if false; // Admin only
    }
  }
}
```

---

## 🔗 Useful Links

### Hackathon & Competition
| Resource | URL |
|----------|-----|
| Gemini Live Agent Challenge | https://geminiliveagentchallenge.devpost.com/ |
| Judging Criteria | https://geminiliveagentchallenge.devpost.com/rules |

### Google AI & Cloud
| Resource | URL |
|----------|-----|
| Gemini API Documentation | https://ai.google.dev/docs |
| Gemini Live API (WebSockets) | https://ai.google.dev/gemini-api/docs/live |
| Google GenAI SDK (JS) | https://github.com/google-gemini/generative-ai-js |
| Google Cloud Run | https://cloud.google.com/run |
| Cloud Firestore | https://cloud.google.com/firestore |
| Firebase Auth | https://firebase.google.com/docs/auth |

### Framework & Libraries
| Resource | URL |
|----------|-----|
| Next.js 15 Documentation | https://nextjs.org/docs |
| React 19 Documentation | https://react.dev |
| Tailwind CSS 4.0 | https://tailwindcss.com |
| shadcn/ui Components | https://ui.shadcn.com |
| Framer Motion | https://motion.dev |

### Philippine Health Resources
| Resource | URL |
|----------|-----|
| Pinggang Pinoy Guidelines | https://www.fnri.dost.gov.ph/ |
| Philippine DOH | https://doh.gov.ph/ |
| FNRI Food Exchange List | https://www.fnri.dost.gov.ph/ |

---

## 👥 Team

| Role | Member |
|------|--------|
| Project Lead & Developer | Ralph John |

---

## 📄 License

MIT License — Open for community improvement and adaptation for elderly care across Southeast Asia.

---

> *"Sa Bantay Puso, ang kalusugan ay hindi nag-iisa."*
> *"With Bantay Puso, your health is never alone."*

---

**Last Updated:** March 13, 2026
**Version:** 1.1.0
**Competition:** Gemini Live Agent Challenge 2026
**Stack:** Next.js 15 + React 19 + TypeScript
