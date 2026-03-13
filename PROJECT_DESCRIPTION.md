# Bantay Puso — Project Description

## Submission for Gemini Live Agent Challenge 2026

---

## 🇵🇭 The Health Crisis We're Fighting

The Philippines faces a silent epidemic. **Cardiovascular disease is the #1 killer of Filipinos**, claiming over 200,000 lives annually. Even more alarming? This crisis creates a devastating domino effect:

```
Heart Disease → Hypertension → Kidney Failure → Dialysis → Death
```

**The numbers are staggering:**

| Condition | Filipinos Affected | Annual Growth |
|-----------|-------------------|---------------|
| Hypertension | 12+ million | +3.2% |
| Heart Disease | 8+ million | +2.8% |
| Chronic Kidney Disease | 7+ million | +4.1% |
| Diabetes (comorbidity) | 4+ million | +5.2% |

The tragedy? **Most of these conditions are preventable** through early detection, consistent monitoring, and lifestyle changes. But the current system is failing our people.

---

## 😔 Why Current Solutions Fail Filipinos

### 1. **The Technology Barrier Affects Everyone**
Traditional health apps require:
- Small text reading
- Complex form inputs
- Manual number entry
- Multiple taps and navigation

**For elderly users** (72-year-old Lola with declining eyesight), checking blood pressure becomes a frustrating ordeal.

**For busy professionals** (35-year-old manager with hypertension), logging daily vitals becomes another time-consuming chore that gets skipped.

**The result:** Both groups abandon health tracking, leading to poor health outcomes.

### 2. **Fragmented Health Data**
- Blood pressure readings are recorded on paper — easily lost
- Medication schedules exist only in memory — easily forgotten
- Meal histories are never tracked — impossible to correlate with health outcomes
- When patients visit their doctors, they rely on vague recollections: *"Doc, medyo mataas ata last week"*

### 3. **The Caregiver & Healthcare Gap**
Over **10 million Filipinos work overseas**, leaving loved ones behind. Caregivers desperately want to monitor their family's health but have zero visibility:
- *"Nay, nainom mo na gamot mo?"* (Mom, did you take your medicine?) — asked daily via video call
- No real-time alerts when something is wrong
- No historical data to share with doctors back home

Doctors also struggle—they receive incomplete data and must make treatment decisions based on patient recall rather than actual metrics.

### 4. **Language and Cultural Barriers**
Health apps are designed for Western users:
- English-only interfaces
- No understanding of Filipino eating habits (rice, patis, bagoong)
- No cultural sensitivity in communication style

---

## 💡 Our Solution: Bantay Puso

**Bantay Puso** (Tagalog: *"Heart Guardian"*) is a **real-time, AI-powered health companion that makes daily tracking completely frictionless** using Google's **Gemini Multimodal Live API**.

It **breaks the text-box paradigm**—instead of typing or navigating menus, users simply hold their digital blood pressure monitors, medication, or daily meals up to their camera. The agent instantly reads the visual data—even if it's upside down—vocally guides them in natural Taglish, and automatically syncs their records to Google Cloud.

### The Vision

> *Every Filipino managing cardiovascular disease—whether you're an elderly patient overwhelmed by complex apps, or a busy professional who simply doesn't have time to manually log daily vitals—deserves a guardian that makes health tracking completely effortless.*

### Who It's For

| User | Their Struggle | How We Help |
|------|----------------|-------------|
| **Elderly Patients** | Overwhelmed by complex apps, can't read small text | Camera-only logging, voice feedback, zero typing |
| **Busy Professionals** | No time for manual data entry between work | Frictionless 5-second logging, hands-free |
| **Family Caregivers** | Zero visibility into loved ones' health | Real-time dashboard from anywhere in the world |
| **Healthcare Providers** | Incomplete data based on patient recall | Comprehensive health records for accurate treatment |

### How It Works

Bantay Puso transforms any smartphone into an intelligent health guardian:

```
┌─────────────────────────────────────────────────────────────────┐
│                      THE BANTAY PUSO EXPERIENCE                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  👵 Lola Maria (72, hypertensive, lives alone in Manila)       │
│  OR                                                            │
│  👨 Carlo (38, marketing manager, hypertensive, always busy)    │
│                                                                 │
│  Morning Routine:                                               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ 1. User opens Bantay Puso                               │   │
│  │                                                          │   │
│  │ 2. Holds BP monitor to camera                           │   │
│  │    → AI: "Good morning! 140 over 90...                  │   │
│  │            medyo mataas ang systolic. Ilog natin ito."   │   │
│  │    (Zero typing - works even if monitor is upside down!) │   │
│  │                                                          │   │
│  │ 3. Shows medication blister pack                        │   │
│  │    → AI: "Amlodipine 5mg, naka-log na!                  │   │
│  │            You took this at 7am yesterday, magaling!"   │   │
│  │                                                          │   │
│  │ 4. Takes photo of breakfast (tapsilog)                  │   │
│  │    → AI: "Nakita ko ang sinangag. Malaki ang            │   │
│  │            sodium ng patis. Baka bukas, konti na lang?" │   │
│  │                                                          │   │
│  │ 5. 💳 Daughter in Dubai / Doctor receives notification: │   │
│  │    "BP is slightly elevated today."                      │   │
│  │                                                          │   │
│  │ Total time: ~30 seconds. Zero typing.                    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Core Capabilities

### 1. 👁️ **Baliktad-Proof BP Scanner** — Vision + Voice
**Problem:** Elderly users can't read small BP monitor displays or type numbers accurately.

**Solution:**
- User holds their digital BP monitor to the camera
- AI extracts readings **regardless of orientation** (upside down, sideways, angled)
- Automatically saves to cloud with timestamp
- Provides warm, culturally-adapted voice feedback

**Voice Response:**
> *"Got it, Lola. 120 over 80. Your pressure is excellent today! Keep it up!"*

---

### 2. 💊 **Pill Identifier & Safety Logger** — Vision + Intelligence
**Problem:** Elderly patients often double-dose or forget medications entirely.

**Solution:**
- User shows blister pack or pill bottle to camera
- AI identifies medication name, dosage, and form
- **Intelligent duplicate detection** warns if medication was already taken
- Logs exact timestamp to prevent dangerous double-dosing

**Voice Response (Normal):**
> *"Amlodipine 5mg, naka-log na. You're all set, Lolo!"*

**Voice Response (Safety Alert):**
> *"Careful, Lola. You already took Metformin this morning at 7 AM. Please check with your doctor before taking another dose."*

---

### 3. 🍽️ **Plate Minder** — Vision + RAG (Filipino Nutrition)
**Problem:** Dietary tracking is tedious; generic apps don't understand Filipino food.

**Solution:**
- User photographs their meal before eating
- AI identifies Filipino dishes (sinigang, adobo, tapsilog, etc.)
- Cross-references with **DOH and Pinggang Pinoy guidelines** (RAG-enabled)
- Provides culturally-relevant, gentle nutritional coaching

**Voice Response:**
> *"That's a balanced plate, Lola! We have rice, vegetables, and fish. Just a tip — maybe go easy on the patis next time, medyo mataas ang sodium. But overall, magaling!"*

---

### 4. 🧘 **Breathing Guide** — Audio + UI Trigger
**Problem:** High BP readings cause anxiety, which raises BP further — a dangerous cycle.

**Solution:**
- When elevated BP is detected, agent smoothly transitions to calming mode
- **Voice-guided breathing exercise** with counting
- Frontend displays synchronized wind animation
- Calming tone modulation helps reduce stress

**Voice Response:**
> *"Let's take a slow breath together, Lola. Inhale... 2... 3... 4... Hold... Now exhale slowly... 2... 3... 4... 5... 6... That's it. You're doing great."*

---

### 5. 👨‍👩‍👧 **Caregiver Dashboard** — Real-time Cloud Sync
**Problem:** Overseas OFW caregivers have zero visibility into loved ones' health.

**Solution:**
- Real-time web dashboard synced via **Google Cloud Firestore**
- View BP trends, medication adherence, meal history
- Receive alerts for critical readings
- **Generate physician-ready reports** for checkups

**Dashboard Features:**
| Feature | Purpose |
|---------|---------|
| 📊 BP Trends | Graph readings over time with threshold alerts |
| 💊 Medication Calendar | Daily/weekly adherence tracking |
| 🍽️ Meal History | Food log with nutritional summaries |
| ⚠️ Alert Center | Critical readings requiring attention |
| 📄 Export Report | One-click PDF for doctor visits |

---

## 🏥 The Physician Connection

One of Bantay Puso's most powerful features: **Data readiness for medical consultations.**

### Current State (Without Bantay Puso)
```
Doctor: "How has your blood pressure been the past month?"
Patient: "Ay... medyo mataas ata last week, Doc."
Doctor: "How high exactly? What time of day?"
Patient: "Ay... nakalimutan ko na po eh."
```

### With Bantay Puso
```
Doctor: "How has your blood pressure been?"
Caregiver: *Shows Bantay Puso dashboard*
- BP readings for past 30 days
- Morning average: 135/85
- Evening average: 125/80
- Medication adherence: 94%
- Dietary sodium alerts: 3 instances
Doctor: "Excellent data. Let's adjust your evening dose."
```

**The result:** More accurate diagnoses, better treatment plans, fewer complications.

---

## 🔬 Technology Innovation

### Why Gemini Live API is Revolutionary for Healthcare

| Traditional Health App | Bantay Puso with Gemini Live |
|------------------------|------------------------------|
| Type numbers manually | Camera extracts automatically |
| Read text instructions | Voice speaks naturally |
| Tap through menus | Speak naturally, hands-free |
| English-only interface | Fluent Taglish (Tagalog-English) |
| Static responses | Context-aware, remembers history |
| No interruption support | Natural conversation flow |

### Multimodal Integration

Bantay Puso breaks the "text box paradigm" by combining:

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  👁️ VISION  │     │  👂 AUDIO   │     │  🗣️ SPEECH  │
│             │     │             │     │             │
│ • BP Monitor│     │ • Voice cmd │     │ • Warm tone │
│ • Medication│  +  │ • Background│  +  │ • Taglish   │
│ • Food plate│     │ • Interruption│   │ • Culturally│
│             │     │             │     │   adapted   │
└─────────────┘     └─────────────┘     └─────────────┘
          │               │                   │
          └───────────────┴───────────────────┘
                          │
                          ▼
              ┌─────────────────────┐
              │  🤖 GEMINI LIVE API │
              │                     │
              │  Real-time          │
              │  Bidirectional      │
              │  Multimodal         │
              │  WebSocket Stream   │
              └─────────────────────┘
```

---

## 📈 Impact Potential

### For Elderly Users
- ✅ **Earlier detection** of concerning BP trends
- ✅ **Better medication adherence** through visual logging
- ✅ **Dietary awareness** with culturally-relevant coaching
- ✅ **Reduced anxiety** with breathing exercises
- ✅ **Technology independence** — no longer dependent on others

### For Busy Professionals
- ✅ **Time savings** — 5-second logging vs. 2+ minutes manual entry
- ✅ **Consistency** — frictionless tracking fits into any schedule
- ✅ **Better health outcomes** without disrupting work
- ✅ **Doctor-ready data** for annual checkups

### For Families & Caregivers
- ✅ **Peace of mind** for overseas OFW caregivers
- ✅ **Real-time visibility** into loved one's health
- ✅ **Early intervention** when alerts are triggered
- ✅ **Better communication** with doctors using data

### For Healthcare Providers
- ✅ **Comprehensive data** for accurate diagnoses
- ✅ **Treatment adherence tracking** between visits
- ✅ **Preventive care insights** — catch issues early
- ✅ **Reduced hospital burden** through better outpatient management

### For the Nation
- ✅ **Reduced CKD cases** through early hypertension control
- ✅ **Lower healthcare costs** from prevention vs. treatment
- ✅ **Healthier workforce** and longer productive lives
- ✅ **Model for other Southeast Asian nations** facing similar crises

---

## 🎯 Why This Project Should Win

### 1. Solves a Real, Urgent Problem
This isn't a tech demo — it's a potential **lifesaver** for millions of Filipinos. The cascade from hypertension to kidney failure is preventable, but only if we catch it early.

### 2. True Multimodal Innovation
We're not just adding voice to an app — we're **reimagining health tracking** for users who can't use traditional apps. Vision + Audio + Speech = Zero barriers.

### 3. Cultural Relevance
Built by Filipinos, for Filipinos. The Lola/Lolo persona, Taglish responses, and understanding of Filipino food culture make this genuinely useful — not just technically impressive.

### 4. Scalable Impact
While designed for the Philippines, this model applies to:
- Other Southeast Asian countries with similar health crises
- Any aging population struggling with technology
- Any diaspora community caring for elderly relatives remotely

### 5. Production-Ready Architecture
- **Google Cloud Run** for scalable, serverless hosting
- **Firestore** for real-time data sync
- **Firebase Auth** for secure access
- **Gemini Live API** for cutting-edge AI
- **HIPAA-aware** data handling practices

---

## 🔮 Future Vision

### Phase 1: Hackathon MVP
- BP Scanner, Medication Logger, Plate Minder
- Basic Caregiver Dashboard
- Cloud Run deployment

### Phase 2: Enhanced Features
- RAG with full DOH/Pinggang Pinoy integration
- Multi-language support (Tagalog, Cebuano, Ilocano)
- Push notifications for caregivers

### Phase 3: Healthcare Integration
- Partnership with Philippine hospitals
- Integration with electronic health records
- Wearable device sync (smartwatches, continuous BP monitors)

### Phase 4: AI Health Predictions
- Predictive alerts for concerning trends
- AI-generated health insights
- Proactive coaching for lifestyle changes

---

## 💬 Closing Statement

Every year, hundreds of thousands of Filipinos die from conditions that could have been prevented. Behind each statistic is a Lola who didn't know her BP was dangerously high. A busy executive who skipped logging because "I'll do it later." A family who lost a loved one too soon.

**Bantay Puso exists to change that story.**

By combining the power of Google's Gemini Live API with deep cultural understanding, we're building a guardian that speaks our language, understands our food, and watches over our hearts—**removing the technology barrier for those who struggle with apps, saving precious time for working professionals, and providing real-time visibility for families and doctors from anywhere in the world.**

> *"Sa Bantay Puso, ang kalusugan ay hindi nag-iisa."*
>
> *"With Bantay Puso, your health is never alone."*

---

**Submitted for:** Gemini Live Agent Challenge 2026
**Track:** Live Agents 🗣️
**Team:** Ralph John

---

*This project uses Google's Gemini Multimodal Live API, Google Cloud Run, Google Cloud Firestore, and Firebase Authentication.*
