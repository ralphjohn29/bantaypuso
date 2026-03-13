"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Droplets, Heart, TrendingUp } from "lucide-react";

const stats = [
  {
    icon: Heart,
    value: "12M+",
    label: "Filipinos with hypertension",
    color: "text-rose-500",
  },
  {
    icon: AlertTriangle,
    value: "200K+",
    label: "Yearly deaths from heart disease",
    color: "text-orange-500",
  },
  {
    icon: Droplets,
    value: "7M+",
    label: "Chronic kidney disease cases",
    color: "text-sky-500",
  },
  {
    icon: TrendingUp,
    value: "+4.1%",
    label: "Annual CKD growth rate",
    color: "text-violet-500",
  },
];

const problems = [
  {
    title: "Digital Exclusion",
    description:
      "Older Filipinos are pushed away by tiny text, rigid forms, and apps that assume constant typing.",
    eyebrow: "Access",
  },
  {
    title: "Fragmented Data",
    description:
      "Blood pressure logs disappear on paper, medicine routines live in memory, and doctor visits rely on guesswork.",
    eyebrow: "Continuity",
  },
  {
    title: "OFW Caregiver Gap",
    description:
      "Families working overseas often learn about a health problem only after it turns into an emergency.",
    eyebrow: "Distance",
  },
];

export function ProblemSection() {
  return (
    <section id="mission" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
          >
            Built to interrupt a deadly chain
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mx-auto mt-4 max-w-3xl text-lg leading-8 text-slate-600"
          >
            Bantay Puso exists to make earlier action possible. The goal is
            simple: reduce friction around everyday monitoring before the path
            from heart disease to hypertension to kidney failure becomes
            irreversible.
          </motion.p>
        </div>

        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="rounded-3xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_20px_60px_-40px_rgba(15,23,42,0.4)]"
            >
              <stat.icon className={`mx-auto h-8 w-8 ${stat.color}`} />
              <p className="mt-4 text-3xl font-bold text-slate-900">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-slate-600">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {problems.map((problem, index) => (
            <motion.div
              key={problem.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="rounded-3xl border border-slate-200/80 bg-[linear-gradient(180deg,_rgba(255,255,255,0.96),_rgba(241,245,249,0.96))] p-7 shadow-[0_30px_80px_-50px_rgba(15,23,42,0.6)]"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
                {problem.eyebrow}
              </p>
              <h3 className="mt-4 text-xl font-semibold text-slate-900">
                {problem.title}
              </h3>
              <p className="mt-3 leading-7 text-slate-600">
                {problem.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
