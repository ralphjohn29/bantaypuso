"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, PlayCircle } from "lucide-react";
import Link from "next/link";

export function CTASection() {
  return (
    <section
      id="cta"
      className="relative overflow-hidden px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="absolute inset-x-0 top-0 h-full bg-[linear-gradient(135deg,_#082f49_0%,_#0f172a_65%,_#172554_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.2),_transparent_25%),radial-gradient(circle_at_bottom_right,_rgba(244,114,182,0.18),_transparent_22%)]" />
      <div className="relative mx-auto max-w-3xl text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl font-bold text-white sm:text-4xl"
        >
          Homepage fixed. Next step is shipping the product story.
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="mt-4 text-lg leading-8 text-sky-100"
        >
          Use the landing page to explain the problem, the multimodal workflow,
          and the hackathon angle while the app routes are still being built
          out.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <a
            href="https://geminiliveagentchallenge.devpost.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="touch-target flex items-center gap-2 rounded-full bg-white px-8 py-4 text-lg font-semibold text-slate-900 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-slate-50"
          >
            <PlayCircle className="h-5 w-5" />
            <span>View challenge page</span>
          </a>
          <Link
            href="#features"
            className="touch-target flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-8 py-4 text-lg font-semibold text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/15"
          >
            <ArrowUpRight className="h-5 w-5" />
            <span>Review feature stack</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
