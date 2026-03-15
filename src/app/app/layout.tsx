import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bantay Puso | Your Health Companion",
  description: "Voice and camera-powered health tracking for Filipino elderly users",
};

export default function ElderlyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      {children}
    </div>
  );
}
