# Bantay Puso - Short Description (For Devpost Submission)

## One-Liner Pitch

**Bantay Puso is a real-time, AI-powered health companion that makes daily tracking completely frictionless using Gemini's Multimodal Live API—whether you're an elderly patient overwhelmed by complex apps, or a busy professional who simply doesn't have time to manually log daily vitals.**

---

## The Problem

Cardiovascular disease is the #1 killer of Filipinos, claiming 200,000+ lives annually. The devastating cascade—Heart Disease → Hypertension → Kidney Failure—is largely preventable through early detection and consistent monitoring.

**But managing hypertension is exhausting for everyone:**

| User Type | Pain Points |
|-----------|-------------|
| **Elderly Patients** | Small text and complex inputs exclude seniors; manual data entry is frustrating with declining eyesight |
| **Busy Professionals** | No time to manually log daily vitals between work and family; health tracking becomes another chore |
| **Family Caregivers** | 10M+ overseas OFWs have zero visibility into loved ones' health |
| **Healthcare Providers** | Patients rely on vague recollections, not data: *"Doc, medyo mataas ata last week"*

---

## The Solution

Bantay Puso **breaks the text-box paradigm**. Instead of typing or navigating menus, users simply hold their digital blood pressure monitors, medication, or daily meals up to their camera. The agent instantly reads the visual data—even if it's upside down—vocally guides them in natural Taglish, and automatically syncs their records to Google Cloud.

Using Google's **Gemini Multimodal Live API**:

**👀 See** — Hold your BP monitor to the camera. Even upside-down, our AI reads the numbers and saves them to the cloud. Zero typing required.

**👂 Hear** — Speak naturally in Filipino or English. The AI understands context and responds with warmth.

**🗣️ Speak** — Get encouraging voice feedback in Taglish with our culturally-adapted persona. Perfect for busy professionals who need quick, hands-free logging.

**☁️ Sync** — Family caregivers and doctors (even overseas) see real-time updates on the caregiver dashboard.

**📊 Share** — Generate physician-ready health reports for doctor visits.

### Who It's For

| User | Benefit |
|------|---------|
| **Elderly with CVD** | Zero typing, camera-only logging, voice feedback |
| **Working Professionals** | Frictionless 5-second logging between meetings |
| **Family Caregivers** | Real-time health visibility from anywhere |
| **Doctors** | Better diagnostic data for accurate treatment |

---

## Key Features

1. **Baliktad-Proof BP Scanner** — Camera reads BP monitors regardless of orientation
2. **Pill Identifier** — Show medication to camera, AI logs intake and prevents double-dosing
3. **Plate Minder** — Photograph meals, get nutrition coaching based on Pinggang Pinoy guidelines
4. **Breathing Guide** — AI detects stress and guides calming exercises
5. **Caregiver Dashboard** — Real-time health data for family members anywhere

---

## Technology Stack

- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS
- **AI:** Google Gemini Multimodal Live API (WebSockets)
- **SDK:** @google/generative-ai (Google GenAI SDK)
- **Hosting:** Google Cloud Run
- **Database:** Google Cloud Firestore (real-time sync)
- **Auth:** Firebase Authentication

---

## Why This Matters

Every Lola who doesn't know her BP is high. Every busy executive who skips logging because "I'll do it later." Every family who loses a loved one too soon. **Bantay Puso exists to change that story.**

**Bantay Puso completely removes the technology barrier** for those who struggle with apps, **saves precious time** for working professionals, and **provides real-time visibility** for families and doctors to monitor heart health from anywhere in the world.

By combining cutting-edge AI with deep cultural understanding, we're building a guardian that speaks our language, understands our food, and watches over our hearts—whether you're in Manila or Dubai, whether you're 25 or 75.

> *"Sa Bantay Puso, ang kalusugan ay hindi nag-iisa."*
> *"With Bantay Puso, your health is never alone."*

---

**Word Count:** ~400 words (fits most hackathon submission limits)
