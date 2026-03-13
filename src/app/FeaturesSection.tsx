"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Camera,
  PillBottle,
  Shield,
  Sparkles,
  Users,
  Utensils,
  Wind,
} from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: Camera,
    title: "Baliktad-Proof BP Scanner",
    description:
      "Point the camera at a BP monitor, even upside down, and the reading is extracted and confirmed aloud.",
    tagline: "No typing. Just show and know.",
    gradient: "from-rose-500 to-orange-400",
  },
  {
    icon: PillBottle,
    title: "Pill Identifier and Logger",
    description:
      "Identify a medication visually, log the intake, and warn against possible double-dosing.",
    tagline: "Never miss or double-dose again.",
    gradient: "from-sky-500 to-cyan-400",
  },
  {
    icon: Utensils,
    title: "Plate Minder",
    description:
      "Analyze meals against Pinggang Pinoy guidance and respond in gentle, culturally aware Taglish.",
    tagline: "Eat right, Pinoy-style.",
    gradient: "from-emerald-500 to-teal-400",
  },
  {
    icon: Wind,
    title: "Breathing Guide",
    description:
      "If the session detects stress or concerning readings, the interface transitions into a calming breathing flow.",
    tagline: "Calm down, breathe easy.",
    gradient: "from-fuchsia-500 to-pink-400",
  },
  {
    icon: Users,
    title: "Caregiver Dashboard",
    description:
      "Families get real-time visibility into readings, medication adherence, meals, and alerts from anywhere.",
    tagline: "Peace of mind for families.",
    gradient: "from-amber-500 to-yellow-400",
  },
  {
    icon: BarChart3,
    title: "Health Analytics",
    description:
      "Patterns become visible over time, making it easier to spot risk and prepare for doctor visits.",
    tagline: "Your health story, visualized.",
    gradient: "from-indigo-500 to-violet-400",
  },
  {
    icon: Shield,
    title: "Privacy and Security",
    description:
      "Sensitive health information is handled with secure storage and a privacy-aware product design.",
    tagline: "Your data, protected.",
    gradient: "from-teal-500 to-emerald-400",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 px-4">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl"
          >
            Powered by{" "}
            <span className="bg-gradient-to-r from-sky-700 via-cyan-600 to-teal-500 bg-clip-text text-transparent">
              Gemini Live API
            </span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mx-auto mt-4 max-w-3xl text-xl leading-8 text-slate-600"
          >
            Multimodal AI that sees, hears, and speaks in a way that fits the
            people it serves.
          </motion.p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="group relative overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white p-8 shadow-[0_35px_90px_-55px_rgba(15,23,42,0.55)] transition-all duration-300 hover:border-sky-200 hover:shadow-[0_45px_110px_-55px_rgba(2,132,199,0.35)]"
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 transition-opacity group-hover:opacity-[0.08]`}
              />

              <div className="relative">
                <div
                  className={`mb-5 inline-flex rounded-2xl bg-gradient-to-br ${feature.gradient} p-3 text-white shadow-lg`}
                >
                  <feature.icon className="h-6 w-6" />
                </div>

                <h3 className="mb-3 text-xl font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mb-4 leading-7 text-slate-600">
                  {feature.description}
                </p>

                <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sky-700">
                  {feature.tagline}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="mt-16 rounded-[2rem] border border-slate-200/80 bg-[linear-gradient(135deg,_rgba(14,165,233,0.08),_rgba(15,23,42,0.02))] p-10 text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-sky-800">
            <Sparkles className="h-4 w-4" />
            Hackathon-ready narrative
          </div>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-slate-600">
            The homepage now focuses on the product value, the health problem,
            and the live-agent flow instead of sending visitors into unfinished
            routes.
          </p>
          <Link
            href="#cta"
            className="touch-target mt-8 inline-flex items-center gap-3 rounded-full bg-slate-900 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-slate-800"
          >
            <Camera className="h-5 w-5" />
            Continue to launch plan
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
