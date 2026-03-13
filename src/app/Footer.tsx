import { Heart } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2 text-slate-600">
            <Heart className="h-5 w-5 text-red-500" />
            <span className="font-semibold">Bantay Puso</span>
          </div>

          <div className="flex items-center gap-6 text-sm text-slate-500">
            <Link href="#mission" className="hover:text-slate-700">
              Mission
            </Link>
            <span>&bull;</span>
            <Link href="#features" className="hover:text-slate-700">
              Features
            </Link>
            <span>&bull;</span>
            <a
              href="https://geminiliveagentchallenge.devpost.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-700"
            >
              Gemini Challenge
            </a>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-slate-500">
          <p>Built for Filipino elderly users and the families who care for them.</p>
          <p className="mt-2">
            Powered by Google Gemini Live API, Next.js, and Firebase.
          </p>
          <p className="mt-4 text-xs text-slate-400">
            Copyright 2026 Bantay Puso. Gemini Live Agent Challenge submission.
          </p>
        </div>
      </div>
    </footer>
  );
}
