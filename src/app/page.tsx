"use client";

import { HeroSection } from "./HeroSection";
import { ProblemSection } from "./ProblemSection";
import { FeaturesSection } from "./FeaturesSection";
import { CTASection } from "./CTASection";
import { Footer } from "./Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.14),_transparent_34%),linear-gradient(180deg,_#f8fbff_0%,_#ffffff_38%,_#f3f7fb_100%)]">
      <HeroSection />
      <ProblemSection />
      <FeaturesSection />
      <CTASection />
      <Footer />
    </div>
  );
}
