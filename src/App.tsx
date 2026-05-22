import React, { useState, useEffect } from "react";
import {
  UserCircle,
  Brain,
  Zap,
  Compass,
  PenTool,
  Folder,
  Leaf,
  Sparkles,
  HelpCircle,
  LogOut,
  X,
  Smile,
  CheckCircle2,
  Calendar,
  Gamepad2
} from "lucide-react";

import { Task, Space } from "./types";
import { DEFAULT_SPACES, DEFAULT_TASKS } from "./data";

// Import Custom Screen Views
import { WelcomeScreen } from "./components/WelcomeScreen";
import { SignInScreen } from "./components/SignInScreen";
import { VibeScreen } from "./components/VibeScreen";
import { FocusScreen } from "./components/FocusScreen";
import { DumpScreen } from "./components/DumpScreen";
import { ProjectsScreen } from "./components/ProjectsScreen";
import { BrainWarmupView } from "./components/games/BrainWarmupView";

export default function App() {
  // ---- state persistence via local storage ----
  const [user, setUser] = useState<{ email: string } | null>(() => {
    const cached = localStorage.getItem("focusflow_user");
    return cached ? JSON.parse(cached) : null;
  });

  const [spaces, setSpaces] = useState<Space[]>(() => {
    const cached = localStorage.getItem("focusflow_spaces");
    return cached ? JSON.parse(cached) : DEFAULT_SPACES;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const cached = localStorage.getItem("focusflow_tasks");
    return cached ? JSON.parse(cached) : DEFAULT_TASKS;
  });

  const [activeEnergy, setActiveEnergy] = useState<"low" | "medium" | "high">(() => {
    return (localStorage.getItem("focusflow_active_energy") as any) || "medium";
  });

  const [currentView, setCurrentView] = useState<
    "welcome" | "signin" | "vibe" | "focus" | "dump" | "projects" | "games"
  >(() => {
    const cachedUser = localStorage.getItem("focusflow_user");
    return cachedUser ? "focus" : "welcome";
  });

  // Emotional support modal / cognitive check-in state
  const [showBrainHelper, setShowBrainHelper] = useState(false);
  const [activeMantraIdx, setActiveMantraIdx] = useState(0);

  const mantras = [
    "Your brain is not broken; it is simply designed for interest-driven exploration. Be kind to yourself.",
    "Bite-sized action is always better than paralysis. Doing 1% is infinitely better than 0%.",
    "It is completely okay to 'shift' a task to later. We work with our energy flow, not against it.",
    "You don't need to see the whole staircase. Just focus on taking the absolute smallest, low-friction step.",
    "Take deep breaths. Your mind is meant for having beautiful ideas, not storing messy lists. Let the platform hold the clutter.",
    "A supportive friend is with you. No pressure. Progress moves in gentle waves, not straight lines."
  ];

  // Sync state changes with persistence layer
  useEffect(() => {
    localStorage.setItem("focusflow_spaces", JSON.stringify(spaces));
  }, [spaces]);

  useEffect(() => {
    localStorage.setItem("focusflow_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("focusflow_active_energy", activeEnergy);
  }, [activeEnergy]);

  // Auth helper
  const handleSignInSuccess = (email: string) => {
    const loggedUser = { email };
    setUser(loggedUser);
    localStorage.setItem("focusflow_user", JSON.stringify(loggedUser));
    setCurrentView("vibe"); // Go to energy checklist right after entering app
  };

  const handleLogActiveUserOut = () => {
    setUser(null);
    localStorage.removeItem("focusflow_user");
    setCurrentView("welcome");
  };

  // State update actions
  const handleAddNewSpace = (space: Omit<Space, "id">) => {
    const newSpace: Space = {
      ...space,
      id: `space-${Date.now()}`
    };
    setSpaces((prev) => [...prev, newSpace]);
  };

  const handleAddTask = (task: Omit<Task, "id" | "createdAt">) => {
    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleCompleteTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, status: "completed", completedAt: new Date().toISOString() }
          : t
      )
    );
    triggerSuccessCelebration();
  };

  const handleShiftTaskToLater = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: "later" } : t))
    );
  };

  // Celebration success pop-ups helper
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationMsg, setCelebrationMsg] = useState("");

  const celebrationMantras = [
    "Sensational effort! Your brain made amazing progress.",
    "A tiny wave completed. Let your mind take a breath.",
    "You did the thing! Savor that dopamine boost.",
    "Gentle steps lead to great heights. Wonderful work!",
    "No pressure. Action finished perfectly."
  ];

  const triggerSuccessCelebration = () => {
    const randomMsg = celebrationMantras[Math.floor(Math.random() * celebrationMantras.length)];
    setCelebrationMsg(randomMsg);
    setShowCelebration(true);
    setTimeout(() => {
      setShowCelebration(false);
    }, 4000);
  };

  // Dynamic route rendering
  const renderActiveScreen = () => {
    switch (currentView) {
      case "welcome":
        return (
          <WelcomeScreen
            onGetStarted={() => {
              // Direct access if user does not want to formalise log-in right now
              if (!user) {
                setUser({ email: "anonymous-calm@focusflow.space" });
              }
              setCurrentView("vibe");
            }}
            onSignInClick={() => setCurrentView("signin")}
          />
        );
      case "signin":
        return (
          <SignInScreen
            onBack={() => setCurrentView("welcome")}
            onSignInSuccess={handleSignInSuccess}
          />
        );
      case "vibe":
        return (
          <VibeScreen
            activeEnergy={activeEnergy}
            onSelectEnergy={(energy) => {
              setActiveEnergy(energy);
              // Shift them gently directly to Focus once energy vibe is selected
              setTimeout(() => {
                setCurrentView("focus");
              }, 400);
            }}
            userName={user?.email ? user.email.split("@")[0] : undefined}
          />
        );
      case "focus":
        return (
          <FocusScreen
            tasks={tasks}
            spaces={spaces}
            activeEnergy={activeEnergy}
            onCompleteTask={handleCompleteTask}
            onShiftToLater={handleShiftTaskToLater}
            onAddTask={handleAddTask}
          />
        );
      case "dump":
        return (
          <DumpScreen
            spaces={spaces}
            onAddTask={handleAddTask}
            onNavigateToFocus={() => setCurrentView("focus")}
          />
        );
      case "projects":
        return (
          <ProjectsScreen
            spaces={spaces}
            tasks={tasks}
            onAddSpace={handleAddNewSpace}
            onOpenAddTaskFormInView={() => {
              setCurrentView("focus");
            }}
          />
        );
      case "games":
        return <BrainWarmupView />;
      default:
        return <div className="text-center py-24 text-on-surface-variant">Flow loading...</div>;
    }
  };

  // State for toggling simulated Android device container
  const [isAndroidFrame, setIsAndroidFrame] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth > 768; // default to true on desktop to demo Android feeling, false on mobile
    }
    return true;
  });

  // Working digital clock for simulated Android status bar
  const [androidTime, setAndroidTime] = useState("09:41");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, "0");
      const mins = String(now.getMinutes()).padStart(2, "0");
      setAndroidTime(`${hrs}:${mins}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Render navigation bar on main application context screens
  const showGlobalFrame = ["vibe", "focus", "dump", "projects", "games"].includes(currentView);

  // Modular helper to render the core FocusFlow application viewport
  const renderAppInterface = (isMockMobile: boolean) => {
    return (
      <div className={`w-full flex-1 flex flex-col relative ${isMockMobile ? "pb-14 max-h-full overflow-y-auto no-scrollbar" : ""}`}>
        {/* Global Success Confetti celebration Popup */}
        {showCelebration && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 p-4 rounded-[22px] bg-primary/95 text-on-primary border border-primary/20 shadow-xl flex items-center gap-3.5 w-[90%] max-w-sm animate-slide-in">
            <div className="w-8 h-8 rounded-full bg-on-primary/10 flex items-center justify-center shrink-0">
              <Smile className="w-4.5 h-4.5 text-on-primary animate-pulse" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-on-primary/60 block leading-none">Dopamine boost</span>
              <p className="text-xs font-bold text-on-primary mt-0.5 leading-tight truncate">
                {celebrationMsg}
              </p>
            </div>
          </div>
        )}

        {/* Global Top Header Navigation (shown on core screens) */}
        {showGlobalFrame && (
          <header className="w-full bg-background/80 backdrop-blur-md sticky top-0 z-40 border-b border-outline-variant/10 shrink-0">
            <div className="w-full max-w-[640px] md:max-w-4xl mx-auto h-14 px-4 flex justify-between items-center">
              {/* Left side profile/App Logo */}
              <div className="flex items-center gap-2.5">
                <div 
                  onClick={() => {
                    if (confirm("Would you like to log out of FocusFlow? Your spaces remain saved locally.")) {
                      handleLogActiveUserOut();
                    }
                  }}
                  className="w-9 h-9 rounded-full bg-surface-lowest border border-outline-variant/30 flex items-center justify-center text-on-surface hover:text-primary hover:border-primary/40 transition-all duration-300 cursor-pointer active:scale-95"
                  title="Sign out of FocusFlow"
                >
                  <UserCircle className="w-4.5 h-4.5" />
                </div>
                <span className="font-extrabold text-base text-primary tracking-tight select-none">
                  FocusFlow
                </span>
              </div>

              {/* Right side Psychology/Brain ADHD guide trigger */}
              <button
                onClick={() => {
                  setActiveMantraIdx(Math.floor(Math.random() * mantras.length));
                  setShowBrainHelper(true);
                }}
                className="w-9 h-9 rounded-full bg-surface-lowest hover:bg-surface-container border border-outline-variant/30 hover:border-primary/40 transition-all duration-300 active:scale-95 text-on-surface-variant hover:text-primary flex items-center justify-center cursor-pointer"
                title="Emotional check-in & support mantra"
              >
                <Brain className="w-4.5 h-4.5" />
              </button>
            </div>
          </header>
        )}

        {/* Mindful ADHD Mantra popover Modal */}
        {showBrainHelper && (
          <div className="absolute inset-0 bg-[#060e20]/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-surface-container border border-outline-variant/25 rounded-[28px] p-6 shadow-2xl relative text-left">
              <button
                onClick={() => setShowBrainHelper(false)}
                className="absolute top-4 right-4 w-7 h-7 rounded-full hover:bg-surface-container-high border border-outline-variant/15 flex items-center justify-center text-on-surface-variant/80 hover:text-on-surface transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 leading-none shrink-0">
                <Brain className="w-5.5 h-5.5" />
              </div>

              <h3 className="text-base font-extrabold text-on-surface mb-1 tracking-tight">
                Gentle Support Check-in
              </h3>
              <p className="text-[10px] font-black text-primary mb-3 block uppercase tracking-widest leading-none">
                ADHD Cognitive Ease
              </p>

              {/* Random Mantra line */}
              <div className="p-3.5 rounded-xl bg-primary/5 border border-primary/10 mb-5 min-h-[90px] flex items-center">
                <p className="text-xs md:text-sm text-on-surface italic font-medium leading-relaxed">
                  "{mantras[activeMantraIdx]}"
                </p>
              </div>

              <div className="flex gap-2.5">
                <button
                  onClick={() => setActiveMantraIdx((prev) => (prev + 1) % mantras.length)}
                  className="flex-1 h-10 rounded-lg bg-surface-lowest hover:bg-surface-container border border-outline-variant/30 text-[11px] font-bold text-on-surface-variant hover:text-on-surface cursor-pointer text-center"
                >
                  Lainnya
                </button>
                <button
                  onClick={() => setShowBrainHelper(false)}
                  className="flex-1 h-10 rounded-lg bg-primary text-on-primary text-[11px] font-bold hover:bg-primary-container cursor-pointer text-center"
                >
                  Fokus Saja
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Primary screens rendering */}
        <div className="flex-1 w-full flex flex-col justify-stretch overflow-x-hidden min-h-0">
          {renderActiveScreen()}
        </div>

        {/* Footer block for landing index layouts */}
        {!showGlobalFrame && (
          <footer className="w-full bg-surface-lowest/70 border-t border-outline-variant/10 py-6 px-4 text-center select-none mt-auto z-10 transition-colors">
            <div className="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
              <div className="text-lg font-bold text-primary tracking-tight">
                FocusFlow
              </div>
              
              <div className="text-[10px] font-bold text-on-surface-variant/50 flex gap-4">
                <a onClick={() => alert("Pendekatan ramah ADHD yang menyesuaikan tingkat energi kognitif Anda.")} className="hover:text-primary hover:underline cursor-pointer">Filosofi</a>
                <a onClick={() => alert("Data sepenuhnya aman tersimpan secara lokal pada piranti Anda.")} className="hover:text-primary hover:underline cursor-pointer">Privasi</a>
                <a onClick={() => alert("Companion design inovatif bagi otak neurodivergent.")} className="hover:text-primary hover:underline cursor-pointer">Kontak</a>
              </div>

              <div className="text-[10px] font-semibold text-primary/75">
                © {new Date().getFullYear()} FocusFlow • Android Companion.
              </div>
            </div>
          </footer>
        )}

        {/* Navigation bar control docks */}
        {showGlobalFrame && (
          <>
            {isMockMobile ? (
              /* Inside smartphone mockup layout navigation bar container */
              <nav className="absolute bottom-0 left-0 right-0 h-14 bg-surface-lowest/90 backdrop-blur-xl border-t border-outline-variant/15 flex justify-around items-center z-40 select-none">
                <button
                  onClick={() => setCurrentView("vibe")}
                  className={`flex-1 flex flex-col items-center justify-center h-full transition-all cursor-pointer ${
                    currentView === "vibe" ? "text-primary" : "text-on-surface-variant/50 hover:text-on-surface"
                  }`}
                >
                  <Zap className="w-4.5 h-4.5 mb-0.5" fill={currentView === "vibe" ? "currentColor" : "none"} />
                  <span className="text-[9px] font-extrabold tracking-wider">Vibe</span>
                </button>

                <button
                  onClick={() => setCurrentView("focus")}
                  className={`flex-1 flex flex-col items-center justify-center h-full transition-all cursor-pointer ${
                    currentView === "focus" ? "text-primary" : "text-on-surface-variant/50 hover:text-on-surface"
                  }`}
                >
                  <Compass className="w-4.5 h-4.5 mb-0.5" fill={currentView === "focus" ? "currentColor" : "none"} />
                  <span className="text-[9px] font-extrabold tracking-wider">Focus</span>
                </button>

                <button
                  onClick={() => setCurrentView("dump")}
                  className={`flex-1 flex flex-col items-center justify-center h-full transition-all cursor-pointer ${
                    currentView === "dump" ? "text-primary" : "text-on-surface-variant/50 hover:text-on-surface"
                  }`}
                >
                  <PenTool className="w-4.5 h-4.5 mb-0.5" fill={currentView === "dump" ? "currentColor" : "none"} />
                  <span className="text-[9px] font-extrabold tracking-wider">Dump</span>
                </button>

                <button
                  onClick={() => setCurrentView("projects")}
                  className={`flex-1 flex flex-col items-center justify-center h-full transition-all cursor-pointer ${
                    currentView === "projects" ? "text-primary" : "text-on-surface-variant/50 hover:text-on-surface"
                  }`}
                >
                  <Folder className="w-4.5 h-4.5 mb-0.5" fill={currentView === "projects" ? "currentColor" : "none"} />
                  <span className="text-[9px] font-extrabold tracking-wider">Spaces</span>
                </button>

                <button
                  onClick={() => setCurrentView("games")}
                  className={`flex-1 flex flex-col items-center justify-center h-full transition-all cursor-pointer ${
                    currentView === "games" ? "text-primary" : "text-on-surface-variant/50 hover:text-on-surface"
                  }`}
                >
                  <Gamepad2 className="w-4.5 h-4.5 mb-0.5" fill={currentView === "games" ? "currentColor" : "none"} />
                  <span className="text-[9px] font-extrabold tracking-wider">Brain</span>
                </button>
              </nav>
            ) : (
              /* Outside normal desktop style floating tab dock overlay */
              <div className="fixed bottom-6 left-1/2 -translate-x-1/2 h-14 bg-[#171f33]/90 backdrop-blur-xl border border-outline-variant/20 rounded-full px-5 flex items-center justify-between gap-5 shadow-2xl z-40 select-none">
                <button
                  onClick={() => setCurrentView("vibe")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    currentView === "vibe"
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <Zap className="w-4 h-4" />
                  <span>Energy Vibe</span>
                </button>

                <button
                  onClick={() => setCurrentView("focus")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    currentView === "focus"
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>Daily Focus</span>
                </button>

                <button
                  onClick={() => setCurrentView("dump")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    currentView === "dump"
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <PenTool className="w-4 h-4" />
                  <span>Mind Dump</span>
                </button>

                <button
                  onClick={() => setCurrentView("projects")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    currentView === "projects"
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <Folder className="w-4 h-4" />
                  <span>Spaces</span>
                </button>

                <button
                  onClick={() => setCurrentView("games")}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    currentView === "games"
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>Asah Otak</span>
                </button>

                <div className="w-px h-6 bg-outline-variant/30"></div>

                <button
                  onClick={() => {
                    const check = confirm("Keluar dari demo flow?");
                    if (check) handleLogActiveUserOut();
                  }}
                  className="text-xs font-bold text-on-surface-variant hover:text-error transition-all cursor-pointer"
                  title="Sign Out"
                >
                  Exit Flow
                </button>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0b1326] text-on-surface relative overflow-x-hidden flex flex-col font-sans select-none pb- safe">
      {/* Ambient Background waves and glowing shapes */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b1326] via-[#0d162d] to-[#0b1326] pointer-events-none z-0"></div>
      <div className="absolute inset-0 bg-wave-gradient pointer-events-none z-0"></div>
      
      {/* Dynamic Energy Color Glow effect */}
      <div className={`absolute top-1/4 -left-32 w-96 h-96 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none z-0 transition-all duration-1000 ${
        activeEnergy === "high"
          ? "bg-primary opacity-15 scale-110"
          : activeEnergy === "medium"
          ? "bg-secondary opacity-15 scale-100"
          : "bg-slate-500 opacity-10 scale-90"
      }`}></div>
      
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-tertiary rounded-full mix-blend-screen filter blur-[120px] opacity-10 pointer-events-none z-0 animate-pulse"></div>

      {isAndroidFrame ? (
        /* ================= ANDROID SIMULATION DEPLOYMENT VIEW ================= */
        <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-8 py-8 px-4 w-full max-w-[1140px] mx-auto z-10 relative">
          
          {/* Simulator Sidebar Info (on the left on large viewports, wraps elegantly) */}
          <div className="flex flex-col gap-4 text-left w-full lg:w-[280px] shrink-0 bg-surface-container/50 border border-outline-variant/20 p-5 rounded-[24px] shadow-lg animate-fade-in">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20 shrink-0">
                <Gamepad2 className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-on-surface">Android Simulator</h3>
                <p className="text-[9px] text-primary font-black uppercase tracking-widest mt-0.5">Live Environment</p>
              </div>
            </div>

            <p className="text-xs text-on-surface-variant font-medium leading-relaxed">
              Selamat datang di pratinjau rancangan <span className="text-primary font-bold">Android OS</span>! Rasakan aplikasi ramah ADHD ini langsung di smartphone emulator virtual yang reaktif lengkap dengan bilah status dinamis dan haptiks visual.
            </p>

            <div className="h-px bg-outline-variant/15 my-1" />

            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-on-surface-variant/80">Opsi Display</span>
              <div className="grid grid-cols-2 bg-surface-lowest p-1 rounded-xl border border-outline-variant/20 shadow-inner">
                <button
                  onClick={() => setIsAndroidFrame(true)}
                  className={`py-2 px-3 rounded-lg text-[10px] font-black tracking-wide transition-all cursor-pointer text-center ${
                    isAndroidFrame ? "bg-primary text-on-primary shadow-md" : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  📱 Android
                </button>
                <button
                  onClick={() => setIsAndroidFrame(false)}
                  className={`py-2 px-3 rounded-lg text-[10px] font-black tracking-wide transition-all cursor-pointer text-center ${
                    !isAndroidFrame ? "bg-primary text-on-primary shadow-md" : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  🌐 Web Full
                </button>
              </div>
            </div>

            <div className="mt-1 flex flex-col gap-2 text-[11px] text-on-surface-variant/85 font-semibold">
              <div className="flex items-center gap-2 bg-surface-lowest/50 py-1.5 px-2.5 rounded-lg border border-outline-variant/5">
                <Smile className="w-3.5 h-3.5 text-secondary shrink-0" />
                <span>Interaksi Sentuh Buttery</span>
              </div>
              <div className="flex items-center gap-2 bg-surface-lowest/50 py-1.5 px-2.5 rounded-lg border border-outline-variant/5">
                <Brain className="w-3.5 h-3.5 text-primary shrink-0 animate-pulse" />
                <span>Leaderboard Terintegrasi</span>
              </div>
            </div>
          </div>

          {/* High-fidelity Android Phone Border container */}
          <div className="relative w-[375px] sm:w-[410px] h-[780px] sm:h-[840px] rounded-[54px] border-[12px] border-slate-800 bg-[#0b1326] shadow-[0_0_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden ring-4 ring-slate-800/10 transform-gpu z-10 filter brightness-[1.03]">
            
            {/* Custom Simulated Android Top Status Bar (Wifi, Signal, Clock inside viewport overlay) */}
            <div className="h-10 bg-surface-lowest flex justify-between items-center px-6 selection:bg-transparent text-[11px] font-bold text-on-surface-variant/90 select-none z-50 shrink-0 border-b border-outline-variant/10 relative">
              
              {/* Left Side: Real clock */}
              <span className="font-sans font-black tabular-nums tracking-wide">{androidTime}</span>
              
              {/* Center: Punch-hole camera Notch */}
              <div className="absolute left-1/2 -translate-x-1/2 top-3 w-4 h-4 rounded-full bg-black border border-slate-900 flex items-center justify-center shadow-inner">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-950/90 shadow-2xl"></div>
              </div>

              {/* Right Side: Status Connectivity Icons */}
              <div className="flex items-center gap-2.5 select-none text-on-surface-variant/80">
                {/* 5G Label */}
                <span className="text-[9px] font-black bg-primary/10 border border-primary/20 text-primary py-[0.5px] px-1 rounded-sm uppercase tracking-wider leading-none">5G</span>
                
                {/* Signal Icon */}
                <span className="flex items-end gap-[1.5px] h-3">
                  <span className="w-[2px] h-[3px] bg-primary rounded-2xs"></span>
                  <span className="w-[2px] h-[5px] bg-primary rounded-2xs"></span>
                  <span className="w-[2px] h-[8px] bg-primary rounded-2xs"></span>
                  <span className="w-[2px] h-[10px] bg-primary rounded-2xs"></span>
                </span>

                {/* Battery percentage with simple block container */}
                <div className="flex items-center gap-1">
                  <span className="text-[9px] font-black text-on-surface-variant/60">85%</span>
                  <div className="w-5.5 h-[11px] border border-on-surface-variant/40 rounded-[3px] p-[1px] flex items-center bg-surface-lowest">
                    <div className="h-full w-[85%] bg-teal-400 rounded-2xs"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Inner Content Render Box with custom CSS transform perspective to bounds absolute popups correctly */}
            <div className="flex-1 overflow-hidden flex flex-col relative w-full bg-background/95 h-full transform translate-z-0">
              {renderAppInterface(true)}
            </div>

            {/* Android Gesture home indicator line bottom pill */}
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-28 h-[4px] bg-white/30 rounded-full z-50 pointer-events-none"></div>
          </div>

          {/* Right spacer for alignment harmony on wide monitors */}
          <div className="hidden xl:block w-[180px] shrink-0" />
        </div>
      ) : (
        /* ================= ORIGINAL WEB VIEW FOR MAXIMUM SPACE ================= */
        <div className="flex-1 w-full max-w-6xl mx-auto flex flex-col z-10 px-4 py-6 animate-fade-in">
          {/* Elegant header control strip to allow swift toggling back to Android mockup representation */}
          <div className="flex justify-end pr-1 mb-5">
            <button
              onClick={() => setIsAndroidFrame(true)}
              className="py-2.5 px-4 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-bold text-primary flex items-center gap-2 border border-outline-variant/15 transition-all cursor-pointer shadow-md active:scale-95 glow-btn"
            >
              <span>📱 Beralih ke Tampilan Android Mockup</span>
            </button>
          </div>
          {renderAppInterface(false)}
        </div>
      )}
    </div>
  );
}

