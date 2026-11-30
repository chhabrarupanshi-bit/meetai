import Link from "next/link";
import { PhoneOff, Sparkles, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

export const CallEnded = () => {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen w-full p-6 overflow-hidden bg-[#030706] text-white selection:bg-emerald-500/30">
      
      {/* Smooth Aurora Mesh Background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          backgroundImage: `
            radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.22), transparent 55%),
            radial-gradient(circle at 85% 90%, rgba(139, 92, 246, 0.14), transparent 50%),
            radial-gradient(circle at 15% 85%, rgba(6, 78, 59, 0.25), transparent 50%)
          `,
        }}
      />

      {/* Subtle Dotted Matrix Pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255, 255, 255, 0.25) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage:
            "radial-gradient(ellipse 60% 60% at 50% 45%, black 30%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 60% 60% at 50% 45%, black 30%, transparent 100%)",
        }}
      />

      {/* Pop-up Card with Smooth Entrance Animation */}
      <div className="relative z-10 w-full max-w-[400px] rounded-3xl bg-[#07110e]/85 backdrop-blur-2xl border border-white/10 p-8 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_0_1px_rgba(16,185,129,0.12)] flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-300">
        
        {/* Top Subtle Highlight Line */}
        <div className="pointer-events-none absolute top-0 inset-x-10 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />

        {/* Icon Badge */}
        <div className="relative mb-5">
          <div className="absolute -inset-2 rounded-2xl bg-rose-500/20 blur-lg" />
          <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/25">
            <PhoneOff className="w-6 h-6 text-rose-400" />
          </div>
        </div>

        {/* Heading & Description */}
        <h2 className="text-2xl font-semibold tracking-tight text-white mb-2">
          Call ended
        </h2>
        <p className="text-sm text-zinc-400 leading-relaxed mb-6">
          Your meeting has wrapped up. Your AI summary and notes are being prepared.
        </p>

        {/* AI Processing Pill */}
        <div className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 mb-6">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="text-xs font-medium text-zinc-300">
            Summary will appear in a few minutes
          </span>
        </div>

        {/* Primary CTA Button */}
        <Button
          nativeButton={false}
          render={<Link href="/meeting" />}
          className="w-full h-11 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm rounded-xl shadow-[0_0_25px_-5px_rgba(16,185,129,0.5)] transition-all duration-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Meetings</span>
        </Button>

      </div>
    </div>
  );
};