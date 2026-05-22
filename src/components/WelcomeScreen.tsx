import React from "react";
import { ArrowRight, Leaf } from "lucide-react";

interface WelcomeScreenProps {
  onGetStarted: () => void;
  onSignInClick: () => void;
}

export function WelcomeScreen({ onGetStarted, onSignInClick }: WelcomeScreenProps) {
  return (
    <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-[1200px] px-6 min-h-screen py-12 text-center animate-fade-in">
      {/* Illustration/Graphic with ambient blur */}
      <div className="mb-10 relative glow-ambient rounded-full p-4 bg-surface-container-high/30 backdrop-blur-sm border border-outline-variant/30">
        <div className="w-36 h-36 md:w-48 md:h-48 rounded-full overflow-hidden flex items-center justify-center bg-surface-lowest">
          <img
            alt="Minimalist abstract art showing gentle, flowing teal waves."
            className="w-full h-full object-cover opacity-80 mix-blend-screen"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCl_IpjR2ZdRO7m1vXJtxrtWPPxzby9A2Z_ArK5gnvlOxccVKjcx7VAPo1vd05f6ijFKfm4jun6JYN7f1M8mmWPpURuJqb2uKBvcAWPs4ErDRzIt46EsiSFjkFeVEOredxnfeZOEdm6JRgT_3I8UxpWxteClFuUyF87q7ZsjlMlsz558mhVmlriBrdJ2z0rwze51OVlno21DRmsZG1qe1qno4e6GN4GeEMJ_d9O2UreXy4Wesw8W1vnUQ-gY4RD-yPXw9K29wvVUUKk"
            referrerPolicy="no-referrer"
          />
        </div>
        {/* Decorative spa/leaf badge on bottom-right */}
        <div className="absolute -bottom-1 -right-1 bg-background p-2.5 rounded-full border border-outline-variant shadow-lg flex items-center justify-center">
          <Leaf className="w-5 h-5 text-primary" />
        </div>
      </div>

      {/* Typography */}
      <div className="flex flex-col gap-4 max-w-2xl mb-12">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-on-surface leading-tight">
          Your gentle space for focus.
        </h1>
        <p className="text-lg md:text-xl text-on-surface-variant max-w-xl mx-auto leading-relaxed">
          A supportive friend for your ADHD brain, designed to work with your energy, not against it.
        </p>
      </div>

      {/* Action Area */}
      <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto items-center justify-center max-w-md">
        <button
          onClick={onGetStarted}
          className="w-full sm:w-auto min-w-[200px] h-14 rounded-2xl bg-primary text-on-primary font-semibold hover:bg-primary-container transition-all shadow-lg hover:shadow-primary/20 hover:-translate-y-0.5 transform duration-200 flex items-center justify-center gap-2 cursor-pointer glow-btn"
        >
          <span>Get Started</span>
          <ArrowRight className="w-5 h-5" />
        </button>

        <button
          onClick={onSignInClick}
          className="w-full sm:w-auto min-w-[120px] h-14 rounded-2xl bg-transparent border border-outline-variant text-primary font-semibold hover:bg-surface-container-high/40 transition-all flex items-center justify-center cursor-pointer"
        >
          Sign In
        </button>
      </div>

      {/* Subtle details */}
      <div className="absolute bottom-6 font-medium text-xs text-on-surface-variant/40">
        FocusFlow • Click anywhere to begin your journey to calm focus.
      </div>
    </div>
  );
}
