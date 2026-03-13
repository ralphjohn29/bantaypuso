# 🩺 Bantay Puso

<div align="center">
  <h3>Frictionless AI-Powered Health Companion</h3>
  <p><strong>Gemini Live Agent Challenge 2026</strong></p>
  <p><em>Track: Live Agents 🗣️</em></p>
</div>

---

## 🇵🇭 The Problem

**Cardiovascular disease is the #1 killer of Filipinos** — claiming 200,000+ lives annually. The devastating cascade:

```
Heart Disease → Hypertension → Kidney Failure → Death
```

**Managing hypertension is exhausting for everyone:**

| User | Pain Point |
|------|------------|
| **Elderly Patients** | Overwhelmed by complex apps, can't read small text |
| **Busy Professionals** | No time for manual data entry between work |
| **Family Caregivers** | 10M+ overseas OFWs have zero visibility |
| **Healthcare Providers** | Incomplete data based on patient recall |

---

## 💡 The Solution

**Bantay Puso** (Tagalog: "Heart Guardian") **breaks the text-box paradigm**. Instead of typing or navigating menus, users simply hold their BP monitors, medication, or meals up to the camera. The AI reads the visual data—even upside down—responds in natural Taglish, and automatically syncs to the cloud.

- 👀 **Sees** — BP monitors, pills, food via camera (works even upside-down!)
- 👂 **Hears** — Natural Filipino speech
- 🗣️ **Speaks** — Warm, culturally-adapted voice responses
- ☁️ **Syncs** — Real-time caregiver dashboard
- ⏱️ **Saves Time** — 5-second logging vs. 2+ minutes manual entry

### Who It's For

| User | Benefit |
|------|---------|
| **Elderly with CVD** | Zero typing, camera-only logging, voice feedback |
| **Busy Professionals** | Frictionless 5-second logging between meetings |
| **Family Caregivers** | Real-time health visibility from anywhere |
| **Doctors** | Better diagnostic data for accurate treatment |

---

## 🎯 Features

| Feature | Description |
|---------|-------------|
| **BP Scanner** | Point camera at BP monitor — AI extracts readings regardless of orientation |
| **Pill Logger** | Show medication — AI logs and prevents double-dosing |
| **Plate Minder** | Photograph meals — Get nutritional coaching based on Pinggang Pinoy |
| **Breathing Guide** | Automatic calming exercise when stress detected |
| **Caregiver Dashboard** | Real-time monitoring for family members |

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 15 (App Router) |
| **UI** | React 19 + TypeScript |
| **Styling** | Tailwind CSS 4 |
| **AI** | Google Gemini Live API |
| **Database** | Google Cloud Firestore |
| **Auth** | Firebase Authentication |
| **Hosting** | Google Cloud Run |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Google Cloud account
- Gemini API key

### Setup

```bash
# Clone the repository
git clone https://github.com/ralphjohn292/bantaypuso.git
cd bantaypuso

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local
# Edit .env.local with your API keys

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

---

## ☁️ Deployment

### Google Cloud Run

```bash
# Set your project
gcloud config set project bantay-puso

# Deploy to Cloud Run
gcloud run deploy bantaypuso \
  --source . \
  --platform managed \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=$GEMINI_API_KEY
```

### Required APIs

```bash
gcloud services enable \
  run.googleapis.com \
  firestore.googleapis.com \
  firebase.googleapis.com \
  aiplatform.googleapis.com
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      NEXT.JS 15 APP                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │   Camera    │  │    Voice    │  │  Dashboard  │            │
│  │  Component  │  │  Interface  │  │    Views    │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   GOOGLE CLOUD SERVICES                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │   Gemini    │  │  Firestore  │  │   Firebase  │            │
│  │  Live API   │  │  Database   │  │    Auth     │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Security

- **Authentication**: Firebase Auth with role-based access
- **Database**: Firestore security rules
- **API**: Server-side API key storage
- **Privacy**: HIPAA-aware data handling

---

## 📁 Project Structure

```
bantaypuso/
├── src/
│   ├── app/                    # Next.js App Router
│   ├── components/             # React components
│   │   ├── camera/            # Camera stream components
│   │   ├── voice/             # Voice interface
│   │   ├── breathing/         # Breathing animation
│   │   └── dashboard/         # Caregiver dashboard
│   ├── hooks/                  # Custom React hooks
│   ├── lib/                    # Utilities & configs
│   │   ├── gemini/            # Gemini Live API client
│   │   ├── firebase/          # Firebase config
│   │   └── utils/             # Helper functions
│   └── types/                  # TypeScript types
├── public/                     # Static assets
├── firebase/                   # Firebase config
└── docs/                       # Documentation
```

---

## 📹 Demo

> Coming soon: Demo video link

---

## 📄 License

MIT License

---

## 👥 Team

| Member | Role |
|--------|------|
| Ralph John | Project Lead & Developer |

---

## 🔗 Links

- [Gemini Live Agent Challenge](https://geminiliveagentchallenge.devpost.com/)
- [Gemini API Docs](https://ai.google.dev/docs)
- [Google Cloud Run](https://cloud.google.com/run)

---

> *"Sa Bantay Puso, ang kalusugan ay hindi nag-iisa."*
>
> *"With Bantay Puso, your health is never alone."*

---

**Built with ❤️ for Filipinos managing cardiovascular disease—whether you're 25 or 75, whether you're in Manila or Dubai.**
