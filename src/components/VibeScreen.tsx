import React from "react";
import { Zap, Battery, Sparkles } from "lucide-react";

interface VibeScreenProps {
  activeEnergy: "low" | "medium" | "high";
  onSelectEnergy: (energy: "low" | "medium" | "high") => void;
  userName?: string;
}

export function VibeScreen({ activeEnergy, onSelectEnergy, userName }: VibeScreenProps) {
  // Get time of day greeting
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good morning!";
    if (hours < 17) return "Good afternoon!";
    return "Good evening!";
  };

  return (
    <div className="w-full max-w-[640px] mx-auto flex flex-col items-center justify-center py-6 px-4 animate-fade-in">
      {/* Title */}
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-on-surface mb-2">
          {userName ? `${getGreeting()}, ${userName}` : getGreeting()}
        </h1>
        <p className="text-lg text-on-surface-variant font-medium">
          How are you feeling today?
        </p>
      </div>

      {/* Energy Options Cards Stack */}
      <div className="w-full flex flex-col gap-5">
        {/* Low Energy Card */}
        <button
          onClick={() => onSelectEnergy("low")}
          className={`w-full text-left p-6 rounded-[28px] border transition-all duration-300 transform active:scale-[0.98] cursor-pointer flex items-center justify-between ${
            activeEnergy === "low"
              ? "bg-surface-container-high border-slate-500 shadow-md ring-1 ring-slate-500/20"
              : "bg-surface-container/60 hover:bg-surface-container border-outline-variant/20 hover:border-outline-variant/40"
          }`}
        >
          <div className="flex-1">
            {/* Minimalist dot/circle badge */}
            <div className="w-10 h-10 rounded-full bg-slate-500/10 border border-slate-500/30 mb-4 flex items-center justify-center">
              <span className="w-3.5 h-3.5 rounded-full bg-slate-500/60"></span>
            </div>
            <h3 className="text-2xl font-bold text-on-surface mb-1">
              Low Energy
            </h3>
            <p className="text-sm font-semibold text-on-surface-variant">
              Gently does it
            </p>
          </div>
          {activeEnergy === "low" && (
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 bg-slate-500/10 px-3.5 py-1.5 rounded-full">
              Active
            </div>
          )}
        </button>

        {/* Medium Energy Card */}
        <button
          onClick={() => onSelectEnergy("medium")}
          className={`w-full text-left p-6 rounded-[28px] border transition-all duration-300 transform active:scale-[0.98] cursor-pointer flex items-center justify-between ${
            activeEnergy === "medium"
              ? "bg-surface-container-high border-secondary/50 shadow-md ring-1 ring-secondary/20"
              : "bg-surface-container/60 hover:bg-surface-container border-outline-variant/20 hover:border-outline-variant/40"
          }`}
        >
          <div className="flex-1">
            {/* Minimalist amber circle */}
            <div className="w-10 h-10 rounded-full bg-secondary/15 border border-secondary/30 mb-4 flex items-center justify-center">
              <span className="w-4 h-4 rounded-full bg-secondary"></span>
            </div>
            <h3 className="text-2xl font-bold text-on-surface mb-1">
              Medium Energy
            </h3>
            <p className="text-sm font-semibold text-secondary">
              Ready for a few things
            </p>
          </div>
          {activeEnergy === "medium" && (
            <div className="text-xs font-bold uppercase tracking-wider text-secondary bg-secondary/10 px-3.5 py-1.5 rounded-full border border-secondary/20">
              Active
            </div>
          )}
        </button>

        {/* High Energy Card */}
        <button
          onClick={() => onSelectEnergy("high")}
          className={`w-full text-left p-6 rounded-[28px] border transition-all duration-300 transform active:scale-[0.98] cursor-pointer flex items-center justify-between ${
            activeEnergy === "high"
              ? "bg-surface-container-high border-primary/50 shadow-md ring-1 ring-primary/20"
              : "bg-surface-container/60 hover:bg-surface-container border-outline-variant/20 hover:border-outline-variant/40"
          }`}
        >
          <div className="flex-1">
            {/* Battery indicator or teal spark */}
            <div className="w-10 h-10 rounded-full bg-primary/15 border border-primary/30 mb-4 flex items-center justify-center text-primary">
              <Battery className="w-5 h-5" fill="currentColor" />
            </div>
            <h3 className="text-2xl font-bold text-on-surface mb-1">
              High Energy
            </h3>
            <p className="text-sm font-semibold text-primary">
              Let's make progress!
            </p>
          </div>
          {activeEnergy === "high" && (
            <div className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3.5 py-1.5 rounded-full border border-primary/25">
              Active
            </div>
          )}
        </button>
      </div>

      {/* Gentle, calm reassuring prompt */}
      <div className="mt-10 px-6 py-4 rounded-2xl bg-surface-lowest/40 border border-outline-variant/20 text-center max-w-sm flex items-center justify-center gap-2">
        <Sparkles className="w-4 h-4 text-primary shrink-0 animate-pulse" />
        <span className="text-xs font-semibold text-on-surface-variant leading-relaxed">
          Your spaces automatically adapt to give you the perfect task match.
        </span>
      </div>
    </div>
  );
}
