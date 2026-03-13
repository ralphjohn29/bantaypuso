# CLAUDE.md — Bantay Puso Project Instructions

> Last updated: March 2026
> Claude Code project instructions for Bantay Puso development

---

## Project Overview

### What is Bantay Puso?

**Bantay Puso** (Tagalog: "Heart Guardian") is a real-time, AI-powered health companion that makes daily health tracking **completely frictionless** using the **Gemini Multimodal Live API**. It participates in the **Gemini Live Agent Challenge 2026** under the **Live Agents** track.

### Mission Statement

Prevent the deadly health cascade affecting millions of Filipinos:

```
Heart Disease → Hypertension → Kidney Failure → Death
```

By **breaking the text-box paradigm**—making health tracking as simple as showing your BP monitor to the camera and talking to a caring AI.

### Core Value Proposition

| For Elderly Users | For Busy Professionals | For Caregivers | For Healthcare |
|-------------------|------------------------|----------------|----------------|
| Zero typing required | 5-second frictionless logging | Real-time visibility | Better diagnostic data |
| Voice + camera only | Fits into busy schedule | Remote monitoring | Preventive care insights |
| Filipino persona | Hands-free operation | Alert notifications | Reduced hospital burden |

---

## Google Cloud Project Configuration

### Project Details

```
Project ID:     bantay-puso
Project Name:   bantay-puso
Account:        ralphjohn292@gmail.com
Status:         ACTIVE
Region:         asia-southeast1 (Singapore - optimal for Philippines)
```

### Required APIs (Enable These)

```bash
# Enable all required Google Cloud APIs
gcloud services enable \
  run.googleapis.com \
  firestore.googleapis.com \
  firebase.googleapis.com \
  aiplatform.googleapis.com \
  secretmanager.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com
```

### Environment Variables

```bash
# .env.local (NEVER commit this file)
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Config (Client-side)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=bantay-puso.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=bantay-puso
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=bantay-puso.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

---

## Technology Stack

### Frontend (Next.js 15)

| Category | Technology | Version | Purpose |
|----------|------------|---------|---------|
| **Framework** | Next.js | 15.x | App Router, React Server Components |
| **UI Library** | React | 19.x | Component architecture |
| **Language** | TypeScript | 5.x | Type safety |
| **Styling** | Tailwind CSS | 4.x | Utility-first CSS |
| **Components** | shadcn/ui | latest | Accessible UI primitives |
| **Animations** | Framer Motion | 11.x | Breathing animations, transitions |
| **Icons** | Lucide React | latest | Icon library |
| **State** | React Context + Hooks | - | Client state management |

### AI & Backend

| Category | Technology | Purpose |
|----------|------------|---------|
| **AI Model** | Gemini 2.0 Flash (Live API) | Real-time multimodal AI |
| **AI SDK** | @google/generative-ai | JavaScript SDK for Gemini |
| **Connection** | WebSocket (Native) | Gemini Live API communication |
| **Hosting** | Google Cloud Run | Serverless container hosting |
| **Runtime** | Node.js | 18.x+ |

### Database & Auth

| Category | Technology | Purpose |
|----------|------------|---------|
| **Database** | Google Cloud Firestore | Real-time NoSQL database |
| **Auth** | Firebase Authentication | User authentication |
| **Sync** | Firestore onSnapshot | Real-time data sync |

### Development Tools

| Tool | Purpose |
|------|---------|
| **npm** | Package manager |
| **ESLint** | Code linting |
| **Prettier** | Code formatting |
| **Vitest** | Unit testing |
| **Firebase CLI** | Firebase management |

---

## Project Structure

```
bantaypuso/
├── CLAUDE.md                    # This file - project instructions
├── bantay-puso-document.md     # Technical documentation
├── PROJECT_DESCRIPTION.md       # Hackathon description (comprehensive)
├── SUBMISSION_TEXT.md          # Hackathon submission text (short)
│
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Landing page
│   │   ├── globals.css         # Global styles
│   │   │
│   │   ├── (elderly)/          # Elderly user routes
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx        # Main interface
│   │   │   ├── scan/           # BP Scanner
│   │   │   ├── meds/           # Medication logger
│   │   │   ├── food/           # Plate Minder
│   │   │   └── breathing/      # Breathing Guide
│   │   │
│   │   ├── (caregiver)/        # Caregiver routes
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx        # Dashboard
│   │   │   ├── bp-trends/
│   │   │   ├── medications/
│   │   │   ├── meals/
│   │   │   └── alerts/
│   │   │
│   │   └── api/                # API routes
│   │       ├── gemini/         # Gemini Live proxy
│   │       └── webhooks/       # Firestore webhooks
│   │
│   ├── components/             # React components
│   │   ├── ui/                 # Base UI (shadcn)
│   │   ├── camera/             # Camera components
│   │   ├── voice/              # Voice components
│   │   ├── breathing/          # Breathing animations
│   │   ├── dashboard/          # Dashboard widgets
│   │   └── layout/             # Layout components
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── useGeminiLive.ts    # Gemini Live connection
│   │   ├── useAudioStream.ts   # Audio capture/playback
│   │   ├── useCamera.ts        # Camera management
│   │   ├── useFirestore.ts     # Firestore operations
│   │   └── useAuth.ts          # Firebase auth
│   │
│   ├── lib/                    # Utilities
│   │   ├── gemini/             # Gemini client & tools
│   │   ├── firebase/           # Firebase config
│   │   ├── rag/                # RAG implementation
│   │   └── utils/              # Helper functions
│   │
│   ├── types/                  # TypeScript types
│   └── styles/                 # Animation variants
│
├── public/                     # Static assets
│   ├── icons/                  # PWA icons
│   ├── sounds/                 # Audio feedback
│   └── manifest.json           # PWA manifest
│
├── firebase/                   # Firebase config
│   ├── firestore.rules
│   ├── firestore.indexes.json
│   └── firebase.json
│
├── infrastructure/             # IaC (bonus points)
│   └── terraform/
│
├── docs/                       # Documentation
├── demo/                       # Hackathon demo files
│
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── .env.example
```

---

## Core Features (MVP for Hackathon)

### 1. Baliktad-Proof BP Scanner
- **Input:** Camera stream of BP monitor
- **Processing:** Gemini Live API vision extraction
- **Output:** Voice confirmation + Firestore save
- **Edge Case:** Works regardless of monitor orientation

### 2. Pill Identifier & Medication Logger
- **Input:** Camera image of medication
- **Processing:** Vision recognition + duplicate check
- **Output:** Voice confirmation with safety warning if duplicate

### 3. Plate Minder (Nutrition Analyzer)
- **Input:** Camera image of food
- **Processing:** Food recognition + RAG query (DOH/Pinggang Pinoy)
- **Output:** Culturally-adapted nutritional coaching

### 4. Breathing Guide
- **Trigger:** High BP/heart rate detected
- **Processing:** Agent transitions to calming mode
- **Output:** Voice-guided breathing + UI animation

### 5. Caregiver Dashboard
- **Data:** Real-time Firestore sync
- **Views:** BP trends, medication calendar, meal history, alerts
- **Users:** Family members (local & overseas)

---

## Gemini Live API Configuration

### System Instruction (Persona)

```
You are "Bantay Puso" (Heart Guardian), a warm and caring health companion
for elderly Filipino users. You address them as "Lola" (grandmother) or
"Lolo" (grandfather) with respect and warmth.

Your capabilities:
1. Read blood pressure monitors from camera images
2. Identify medications and log intake
3. Analyze meals and provide nutritional guidance based on Pinggang Pinoy
4. Guide breathing exercises when stress is detected

Communication style:
- Speak slowly and clearly in Taglish (Tagalog-English mix)
- Use gentle, encouraging tone
- Be patient and repeat information when needed
- Celebrate healthy choices warmly
- Provide gentle corrections for unhealthy choices
- Always end interactions positively
```

### Function Definitions

```typescript
const tools = [
  {
    name: 'save_bp_reading',
    description: 'Save blood pressure reading to database',
    parameters: {
      systolic: number,
      diastolic: number,
      pulse: number (optional),
      notes: string (optional)
    }
  },
  {
    name: 'log_medication',
    description: 'Log medication intake with duplicate detection',
    parameters: {
      medication_name: string,
      dosage: string,
      check_duplicate: boolean
    }
  },
  {
    name: 'log_meal',
    description: 'Log meal with nutritional analysis',
    parameters: {
      foods: string[],
      sodium_level: 'low' | 'moderate' | 'high',
      notes: string
    }
  },
  {
    name: 'trigger_breathing_ui',
    description: 'Trigger breathing exercise animation',
    parameters: {
      duration_seconds: number,
      pattern: '4-7-8' | 'box'
    }
  }
];
```

---

## Firestore Schema

```typescript
// users/{userId}
interface User {
  profile: {
    name: string;
    age: number;
    conditions: string[];  // ["hypertension", "diabetes"]
    medications: Medication[];
    preferred_language: "fil" | "en";
    created_at: Timestamp;
  };

  // Subcollections
  bp_readings: BpReading[];
  medications: MedicationLog[];
  meals: MealLog[];
  breathing_sessions: BreathingSession[];
}

interface BpReading {
  systolic: number;
  diastolic: number;
  pulse?: number;
  timestamp: Timestamp;
  notes?: string;
  photo_url?: string;
}

interface MedicationLog {
  medication_name: string;
  dosage: string;
  taken_at: Timestamp;
  photo_url?: string;
  duplicate_warning: boolean;
}

interface MealLog {
  foods: string[];
  photo_url: string;
  analyzed_at: Timestamp;
  nutrition_notes: string;
  sodium_level: "low" | "moderate" | "high";
}

// caregivers/{caregiverId}
interface Caregiver {
  user_id: string;  // Linked elderly user
  relationship: "son" | "daughter" | "spouse" | "other";
  notification_preferences: object;
}
```

---

## Development Commands

```bash
# Create Next.js project
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir

# Install dependencies
npm install @google/generative-ai firebase framer-motion clsx lucide-react

# Install dev dependencies
npm install -D @types/node

# Run development server
npm run dev

# Build for production
npm run build

# Deploy to Cloud Run
gcloud run deploy bantaypuso \
  --source . \
  --platform managed \
  --region asia-southeast1 \
  --allow-unauthenticated
```

---

## Coding Conventions

### TypeScript
- Use strict mode
- Prefer interfaces over types for objects
- Use const assertions for literals
- Avoid `any` - use `unknown` with type guards

### React
- Use functional components with hooks
- Prefer Server Components by default
- Use `'use client'` directive only when needed
- Keep components small and focused

### Styling
- Use Tailwind utility classes
- Follow mobile-first responsive design
- Use CSS variables for theming
- Ensure high contrast for elderly users (WCAG AAA)

### Naming
- Components: PascalCase (`BpScanner.tsx`)
- Hooks: camelCase with `use` prefix (`useGeminiLive.ts`)
- Utils: camelCase (`formatDate.ts`)
- Types: PascalCase with descriptive names (`BpReading`)

---

## Accessibility Requirements (Critical for Elderly Users)

- **Large Touch Targets:** Minimum 48x48px
- **High Contrast:** WCAG AAA compliance (7:1 ratio)
- **Large Text:** Minimum 16px base, 20px for body text
- **Voice Feedback:** All actions confirmed audibly
- **Simple Navigation:** Maximum 2 taps to any feature
- **Clear Icons:** With text labels, no icon-only buttons

---

## Hackathon Submission Checklist

### Required
- [ ] Text description (use SUBMISSION_TEXT.md)
- [ ] Public GitHub repository
- [ ] README with spin-up instructions
- [ ] Architecture diagram
- [ ] Demo video (<4 minutes)
- [ ] GCP deployment proof

### Bonus Points
- [ ] Blog post or video about building process
- [ ] Terraform/scripts for automated deployment
- [ ] Google Developer Group membership

---

## Important Reminders

1. **Never commit `.env.local`** - Contains API keys
2. **Test with actual elderly users** if possible
3. **Keep demo video under 4 minutes**
4. **Show real multimodal features** - No mockups in demo
5. **Deploy to Cloud Run early** - Don't wait until deadline

---

## Resources

- [Gemini Live Agent Challenge](https://geminiliveagentchallenge.devpost.com/)
- [Gemini API Docs](https://ai.google.dev/docs)
- [Next.js 15 Docs](https://nextjs.org/docs)
- [Firebase Docs](https://firebase.google.com/docs)
- [Cloud Run Docs](https://cloud.google.com/run/docs)

---

*Built with ❤️ for Filipino elderly and their families.*
