import React, { useState } from "react";
import { PenTool, Sparkles, Check, CheckCircle2, RefreshCw, AlertCircle, HelpCircle } from "lucide-react";
import { BrainDumpOrganizedResult, Space, Task } from "../types";

interface DumpScreenProps {
  spaces: Space[];
  onAddTask: (task: Omit<Task, "id" | "createdAt">) => void;
  onNavigateToFocus: () => void;
}

export function DumpScreen({ spaces, onAddTask, onNavigateToFocus }: DumpScreenProps) {
  const [dumpText, setDumpText] = useState("");
  const [isAIProcessing, setIsAIProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [organizedResult, setOrganizedResult] = useState<BrainDumpOrganizedResult | null>(null);

  // Run Gemini-powered dump organizer
  const handleOrganizeDump = async () => {
    if (!dumpText.trim()) return;
    setIsAIProcessing(true);
    setErrorMessage("");
    setOrganizedResult(null);

    try {
      const response = await fetch("/api/gemini/organize-dump", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dumpText })
      });

      if (!response.ok) {
        throw new Error("Could not process your mind dump right now. Please try again.");
      }

      const data = await response.json();
      setOrganizedResult(data);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An error occurred during organization.");
    } finally {
      setIsAIProcessing(false);
    }
  };

  // Accept a task extracted by the AI, saving it into local state list
  const [acceptedIndexes, setAcceptedIndexes] = useState<number[]>([]);

  const handleAcceptTask = (task: any, idx: number) => {
    // Map Space string to existing Spaces
    let spaceId = spaces[0]?.id || "space-deep-work";
    const foundSpace = spaces.find(
      (s) => s.name.toLowerCase().includes(task.space.toLowerCase()) || task.space.toLowerCase().includes(s.name.toLowerCase())
    );
    if (foundSpace) {
      spaceId = foundSpace.id;
    }

    onAddTask({
      title: task.title,
      description: task.breakdown || "",
      durationMinutes: task.duration || 15,
      energyRequired: task.energy || "medium",
      spaceId: spaceId,
      status: "active",
      steps: []
    });

    setAcceptedIndexes((prev) => [...prev, idx]);
  };

  const handleAcceptAll = () => {
    if (!organizedResult) return;
    organizedResult.tasks.forEach((task, idx) => {
      if (!acceptedIndexes.includes(idx)) {
        handleAcceptTask(task, idx);
      }
    });
  };

  return (
    <div className="w-full max-w-[640px] mx-auto py-4 px-4 flex flex-col gap-6 animate-fade-in pb-16">
      {/* Title */}
      <div className="text-left mb-1">
        <h2 className="text-3xl font-bold text-on-surface">Mind Dump</h2>
        <p className="text-sm text-on-surface-variant font-medium">
          Get everything out of your working memory.
        </p>
      </div>

      {/* Main text area glass panel */}
      <div className="w-full glass-card rounded-[32px] p-6 text-left flex flex-col gap-4">
        <textarea
          rows={11}
          value={dumpText}
          onChange={(e) => setDumpText(e.target.value)}
          placeholder="I have to write the design rules, clean the desk workspace, pay the water statement bills (due soon!), and check on the logo drafts..."
          className="w-full bg-transparent border-0 text-on-surface font-semibold text-lg md:text-xl placeholder:text-on-surface-variant/30 leading-relaxed resize-none focus:outline-none focus:ring-0"
        />

        {/* Action button */}
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleOrganizeDump}
            disabled={!dumpText.trim() || isAIProcessing}
            className="flex-1 h-14 rounded-2xl bg-primary text-on-primary font-bold text-sm hover:bg-primary-container transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-40"
          >
            <Sparkles className={`w-4.5 h-4.5 ${isAIProcessing ? "animate-spin" : ""}`} />
            <span>{isAIProcessing ? "Sifting & Organizing thoughts..." : "Save & Clean Clutter with AI"}</span>
          </button>

          {dumpText.trim() && (
            <button
              onClick={() => {
                // Easy fallback saving as raw general tasks if AI is skipped
                onAddTask({
                  title: dumpText.substring(0, 50) + (dumpText.length > 50 ? "..." : ""),
                  description: dumpText,
                  durationMinutes: 15,
                  energyRequired: "low",
                  spaceId: spaces[0]?.id || "space-deep-work",
                  status: "active"
                });
                setDumpText("");
                alert("Thoughts saved directly into your focal actions!");
              }}
              className="h-14 px-5 rounded-2xl border border-outline-variant hover:bg-surface-variant/40 text-on-surface-variant text-sm font-semibold transition-all cursor-pointer"
            >
              Direct Save
            </button>
          )}
        </div>

        {/* Sub text note */}
        <div className="flex items-center gap-2 text-xs font-semibold text-on-surface-variant/50 mt-1 select-none">
          <HelpCircle className="w-3.5 h-3.5 shrink-0 text-primary/40" />
          <span>Don't worry about structuring or details now, just write or paste it.</span>
        </div>
      </div>

      {/* AI Processing Reassurance Banner */}
      {isAIProcessing && (
        <div className="p-5 rounded-2xl bg-surface-lowest/70 border border-primary/20 flex flex-col gap-1.5 animate-pulse text-left">
          <span className="text-xs font-bold text-primary uppercase tracking-wider">ADHD Calm Helper</span>
          <p className="text-sm font-medium text-on-surface-variant leading-relaxed">
            "Your mind is for having ideas, not holding them. Take a deep breath while the AI validates your thoughts and creates a gentle plan."
          </p>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-error-container/40 border border-error/20 text-error text-xs flex items-center gap-2 text-left">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Organised Results View */}
      {organizedResult && (
        <div className="flex flex-col gap-5 animate-slide-in text-left">
          {/* Empathy Notes Section */}
          <div className="p-5 rounded-[24px] bg-primary/5 border border-primary/10">
            <span className="text-xs font-bold text-primary uppercase tracking-wider block mb-1">
              Cognitive Declutter Summary
            </span>
            <p className="text-sm font-medium text-on-surface leading-relaxed">
              {organizedResult.empathyNote}
            </p>
          </div>

          {/* Action Tasks Extracted */}
          <div className="flex flex-col gap-3.5">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">
                Extracted Actions ({organizedResult.tasks.length})
              </h4>
              {acceptedIndexes.length < organizedResult.tasks.length && (
                <button
                  onClick={handleAcceptAll}
                  className="text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  Save All to Spaces
                </button>
              )}
            </div>

            <div className="flex flex-col gap-3.5">
              {organizedResult.tasks.map((task, idx) => {
                const isSaved = acceptedIndexes.includes(idx);
                return (
                  <div
                    key={idx}
                    className={`p-5 rounded-[24px] border transition-all ${
                      isSaved
                        ? "bg-surface-lowest/50 border-primary/25 opacity-70"
                        : "bg-surface-container/90 border-outline-variant/20 hover:border-outline-variant/40"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <h5 className={`font-bold text-base leading-snug ${isSaved && "line-through text-on-surface-variant/40"}`}>
                          {task.title}
                        </h5>
                        <p className="text-xs text-on-surface-variant leading-normal mt-1.5 font-medium">
                          {task.breakdown}
                        </p>
                      </div>

                      {isSaved ? (
                        <span className="text-[10px] font-bold text-primary uppercase tracking-widest bg-primary/10 px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                          <span>Saved</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleAcceptTask(task, idx)}
                          className="px-3.5 py-1.5 text-xs font-bold bg-primary hover:bg-primary-container text-on-primary rounded-xl transition-all cursor-pointer shrink-0"
                        >
                          Save
                        </button>
                      )}
                    </div>

                    <div className="flex gap-2.5 items-center mt-3 select-none">
                      <span className="text-[10px] uppercase font-bold text-primary/80">
                        {task.space}
                      </span>
                      <span className="text-[10px] text-on-surface-variant/40 font-semibold">•</span>
                      <span className="text-[10px] font-bold text-on-surface-variant/70 capitalize">
                        {task.energy} Energy
                      </span>
                      <span className="text-[10px] text-on-surface-variant/40 font-semibold">•</span>
                      <span className="text-[10px] font-bold text-on-surface-variant/60">
                        ~{task.duration} min
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => {
                setOrganizedResult(null);
                setDumpText("");
                onNavigateToFocus();
              }}
              className="mt-2 w-full h-13 rounded-xl bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant/30 font-bold text-sm text-on-surface flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <span>Go to Focus Dashboard</span>
              <CheckCircle2 className="w-4 h-4 text-primary" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
