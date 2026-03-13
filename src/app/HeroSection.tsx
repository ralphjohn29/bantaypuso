"use client";

import { motion } from "framer-motion";
import { ArrowRight, Camera, Heart, Mic, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-sky-100/70 bg-[linear-gradient(135deg,_#0f172a_0%,_#112d59_42%,_#155e75_100%)] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(125,211,252,0.18),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(248,113,113,0.18),_transparent_24%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-white/20" />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-4 py-20 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-28">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-sky-100 backdrop-blur-sm"
          >
            Gemini Live Agent Challenge 2026
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.1 }}
            className="mb-6 flex items-center gap-4"
          >
            <Image
              src="/logo.png"
              alt="Bantay Puso logo"
              width={72}
              height={72}
              className="h-14 w-14 rounded-2xl bg-white/10 p-1.5 shadow-lg ring-1 ring-white/20"
            />
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-sky-200">
                Heart Guardian
              </p>
              <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
                Bantay Puso
              </h1>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
            className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
          >
            Health tracking for Filipino families, without the text box.
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-6 max-w-2xl text-lg leading-8 text-sky-100 sm:text-xl"
          >
            Show a blood pressure monitor, medicine, or meal to the camera and
            speak naturally. Gemini Live handles the multimodal interaction,
            while the product stays warm, simple, and usable for Lola, Lolo,
            and the family watching over them.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-10 flex flex-col items-start gap-4 sm:flex-row"
          >
            <Link
              href="#features"
              className="touch-target inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-base font-semibold text-slate-900 shadow-lg shadow-sky-950/20 transition hover:-translate-y-0.5 hover:bg-slate-50"
            >
              <Camera className="h-5 w-5" />
              See the live features
            </Link>
            <Link
              href="#mission"
              className="touch-target inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-7 py-4 text-base font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/15"
            >
              Why this matters
              <ArrowRight className="h-5 w-5" />
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mt-14 grid gap-4 text-sm text-sky-100 sm:grid-cols-3"
          >
            <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-5 backdrop-blur-sm">
              <Camera className="h-8 w-8 text-cyan-300" />
              <h3 className="mt-4 font-semibold text-white">
                Vision-enabled logging
              </h3>
              <p className="mt-2 leading-6">
                Reads BP monitors, pills, and meals from the camera.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-5 backdrop-blur-sm">
              <Mic className="h-8 w-8 text-emerald-300" />
              <h3 className="mt-4 font-semibold text-white">
                Voice-first coaching
              </h3>
              <p className="mt-2 leading-6">
                Taglish guidance designed to feel caring, not clinical.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-5 backdrop-blur-sm">
              <Users className="h-8 w-8 text-fuchsia-300" />
              <h3 className="mt-4 font-semibold text-white">
                Caregiver visibility
              </h3>
              <p className="mt-2 leading-6">
                Shared updates for families caring from Manila to abroad.
              </p>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="relative"
        >
          <div className="absolute inset-0 rounded-[2rem] bg-[radial-gradient(circle_at_top,_rgba(125,211,252,0.24),_transparent_35%)] blur-3xl" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/12 bg-white/10 p-6 shadow-2xl shadow-sky-950/25 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-sky-200">
                  Live demo flow
                </p>
                <h2 className="mt-2 text-2xl font-bold">
                  One conversation, four jobs
                </h2>
              </div>
              <Heart className="h-10 w-10 text-rose-300" />
            </div>

            <div className="mt-6 space-y-4">
              {[
                [
                  "Scan blood pressure",
                  "Camera reads the monitor and confirms the numbers aloud.",
                ],
                [
                  "Log medication",
                  "AI checks if the pill may already have been taken.",
                ],
                [
                  "Review meals",
                  "Plate Minder gives sodium-aware coaching for Filipino food.",
                ],
                [
                  "Calm the moment",
                  "Breathing mode appears when readings suggest stress or risk.",
                ],
              ].map(([title, copy], index) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/10 bg-slate-950/20 p-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-200">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-white">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-sky-100">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
