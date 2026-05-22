import React, { useState } from "react";
import { Clock, CheckCircle2, ChevronRight, Sparkles, RefreshCw, AlertCircle, PlusCircle, Check } from "lucide-react";
import { Task, Space } from "../types";

interface FocusScreenProps {
  tasks: Task[];
  spaces: Space[];
  activeEnergy: "low" | "medium" | "high";
  onCompleteTask: (taskId: string) => void;
  onShiftToLater: (taskId: string) => void;
  onAddTask: (task: Omit<Task, "id" | "createdAt">) => void;
}

export function FocusScreen({
  tasks,
  spaces,
  activeEnergy,
  onCompleteTask,
  onShiftToLater,
  onAddTask
}: FocusScreenProps) {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [showTaskForm, setShowTaskForm] = useState(false);

  // Task form local state
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDuration, setNewDuration] = useState(15);
  const [newSpaceId, setNewSpaceId] = useState(spaces[0]?.id || "");
  const [newEnergy, setNewEnergy] = useState<"low" | "medium" | "high">("medium");

  // Get current active/incomplete tasks
  const activeTasks = tasks.filter((t) => t.status === "active");

  // Recommendation: filter active tasks based on current energy vibe (or any active tasks if none match)
  const energyMatchedTasks = activeTasks.filter((t) => t.energyRequired === activeEnergy);
  const displayTasks = energyMatchedTasks.length > 0 ? activeTasks : activeTasks;

  // The single primary focused task matches the first active task in display pile
  const primaryTask = displayTasks[0];
  const nextInLine = displayTasks.slice(1);

  // Local Task Step Toggle
  const [completedSteps, setCompletedSteps] = useState<{ [taskId: string]: number[] }>({});

  const handleToggleStep = (taskId: string, index: number) => {
    setCompletedSteps((prev) => {
      const currentList = prev[taskId] || [];
      const newList = currentList.includes(index)
        ? currentList.filter((i) => i !== index)
        : [...currentList, index];
      return { ...prev, [taskId]: newList };
    });
  };

  // AI Task Breakdown call (using process.env API key backed path /api/gemini/breakdown)
  const [aiBreakdowns, setAiBreakdowns] = useState<{
    [taskId: string]: { supportPhrase: string; steps: { title: string; durationMinutes: number; description: string }[] };
  }>({});

  const handleDeconstruct = async (task: Task) => {
    setIsAiLoading(true);
    setAiError("");
    try {
      const response = await fetch("/api/gemini/breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          energyLevel: activeEnergy
        })
      });

      if (!response.ok) {
        throw new Error("Failed to fetch breakdown from Gemini assistant.");
      }

      const data = await response.json();
      if (data && data.steps) {
        setAiBreakdowns((prev) => ({
          ...prev,
          [task.id]: data
        }));

        // Convert the steps in our central task model if desirable (or just keep in local UI)
        task.steps = data.steps.map((s: any) => ({ title: s.title, completed: false }));
      }
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "An error occurred while breaking down the task with AI.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Handle manual task submission
  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask({
      title: newTitle,
      description: newDesc,
      durationMinutes: newDuration,
      energyRequired: newEnergy,
      spaceId: newSpaceId,
      status: "active",
      steps: []
    });
    setNewTitle("");
    setNewDesc("");
    setNewDuration(15);
    setNewEnergy("medium");
    setShowTaskForm(false);
  };

  return (
    <div className="w-full max-w-[640px] mx-auto py-4 px-4 flex flex-col gap-6 animate-fade-in pb-16">
      {/* Header Banner */}
      <div className="flex justify-between items-center mb-2">
        <div>
          <h2 className="text-3xl font-bold text-on-surface">Today's Focus</h2>
          <p className="text-sm text-on-surface-variant font-medium">
            Steady pace. No rush.
          </p>
        </div>
        <button
          onClick={() => setShowTaskForm(!showTaskForm)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant/20 text-xs font-semibold text-primary transition-all cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Quick Add Task Form Panel */}
      {showTaskForm && (
        <form
          onSubmit={handleTaskSubmit}
          className="w-full p-6 bg-surface-container/90 rounded-[32px] border border-outline-variant/30 flex flex-col gap-4 animate-slide-in relative overflow-hidden"
        >
          <h3 className="text-lg font-bold text-on-surface">New Action</h3>
          <div className="flex flex-col gap-1">
            <input
              type="text"
              placeholder="What's the absolute simplest first step?"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full h-12 px-4 rounded-xl bg-surface-lowest border border-outline-variant text-on-surface text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/40"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-on-surface-variant">Vibe/Energy</label>
              <select
                value={newEnergy}
                onChange={(e) => setNewEnergy(e.target.value as any)}
                className="h-11 px-3 rounded-xl bg-surface-lowest border border-outline-variant text-sm focus:border-primary text-on-surface"
              >
                <option value="low">Low Energy</option>
                <option value="medium">Medium Energy</option>
                <option value="high">High Energy</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-on-surface-variant">Space</label>
              <select
                value={newSpaceId}
                onChange={(e) => setNewSpaceId(e.target.value)}
                className="h-11 px-3 rounded-xl bg-surface-lowest border border-outline-variant text-sm focus:border-primary text-on-surface"
              >
                {spaces.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-2">
            <button
              type="button"
              onClick={() => setShowTaskForm(false)}
              className="px-4 py-2 text-xs font-bold text-on-surface-variant hover:text-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-primary text-on-primary font-bold text-xs hover:bg-primary-container transition-all"
            >
              Add Project Action
            </button>
          </div>
        </form>
      )}

      {/* Primary Highlight Target */}
      {primaryTask ? (
        <article className="relative w-full glass-card rounded-[32px] p-6 text-left flex flex-col gap-5 border border-primary/25 shadow-xl transition-shadow duration-300">
          {/* Top highlight bar */}
          <div className="absolute top-0 bottom-0 left-0 w-2.5 bg-gradient-to-b from-primary to-primary-container rounded-l-[32px]" />

          <div className="flex justify-between items-start gap-4 pl-3">
            <div>
              <span className="text-xs font-bold tracking-widest text-primary uppercase bg-primary/10 px-3 py-1 rounded-full">
                Just Do This One
              </span>
              <h3 className="text-2xl md:text-3xl font-bold text-on-surface mt-3 tracking-tight">
                {primaryTask.title}
              </h3>
            </div>
            {/* Quick estimates */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-surface-container-high border border-outline-variant/30 font-semibold text-xs text-on-surface-variant text-nowrap select-none">
              <Clock className="w-3.5 h-3.5 text-primary" />
              <span>~{primaryTask.durationMinutes} min</span>
            </div>
          </div>

          {/* Description */}
          {primaryTask.description && (
            <p className="text-sm md:text-base text-on-surface-variant leading-relaxed pl-3 font-medium">
              {primaryTask.description}
            </p>
          )}

          {/* Tag labels */}
          <div className="flex gap-2.5 pl-3 flex-wrap">
            <span className="text-xs font-semibold px-3.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant capitalize">
              {spaces.find((s) => s.id === primaryTask.spaceId)?.name || "Personal"}
            </span>
            <span className={`text-xs font-semibold px-3.5 py-1 rounded-full ${
              primaryTask.energyRequired === "high"
                ? "bg-primary/10 text-primary border border-primary/15"
                : primaryTask.energyRequired === "medium"
                ? "bg-secondary/10 text-secondary border border-secondary/15"
                : "bg-slate-500/10 text-slate-300 border border-slate-500/15"
            } capitalize`}>
              {primaryTask.energyRequired} Energy
            </span>
          </div>

          {/* Interactive Micro Steps Checklist Section */}
          <div className="pl-3 mt-2 flex flex-col gap-3">
            {/* If AI custom breakdown has been returned */}
            {aiBreakdowns[primaryTask.id] && (
              <div className="p-4 rounded-2xl bg-primary/5 border border-primary/15 mb-2">
                <p className="text-xs font-bold text-primary italic leading-relaxed mb-3">
                  " {aiBreakdowns[primaryTask.id].supportPhrase} "
                </p>
              </div>
            )}

            {/* Steps list */}
            {((primaryTask.steps && primaryTask.steps.length > 0) || aiBreakdowns[primaryTask.id]?.steps) && (
              <div className="flex flex-col gap-2.5">
                <h4 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-1">
                  Gentle Steps
                </h4>
                {(aiBreakdowns[primaryTask.id]?.steps || primaryTask.steps || []).map((step: any, idx: number) => {
                  const isDone = (completedSteps[primaryTask.id] || []).includes(idx);
                  return (
                    <button
                      key={idx}
                      onClick={() => handleToggleStep(primaryTask.id, idx)}
                      className="w-full text-left flex items-start gap-3 p-3.5 rounded-2xl bg-surface-lowest/70 hover:bg-surface-lowest border border-outline-variant/15 hover:border-outline-variant/30 transition-all cursor-pointer group"
                    >
                      <div className={`w-5 h-5 rounded-full border-1.5 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        isDone
                          ? "bg-primary border-primary text-on-primary"
                          : "border-outline-variant group-hover:border-primary/50"
                      }`}>
                        {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <div className="flex-1">
                        <span className={`text-sm font-semibold leading-snug block ${
                          isDone ? "line-through text-on-surface-variant/40" : "text-on-surface"
                        }`}>
                          {step.title}
                        </span>
                        {step.description && !isDone && (
                          <span className="text-xs font-medium text-on-surface-variant/70 leading-normal block mt-1">
                            {step.description}
                          </span>
                        )}
                        {step.durationMinutes && !isDone && (
                          <span className="text-[10px] font-bold text-primary/80 uppercase tracking-widest block mt-1">
                            ~{step.durationMinutes} min
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Deconstruct Task button triggers Gemini prompt */}
            {!aiBreakdowns[primaryTask.id] && (!primaryTask.steps || primaryTask.steps.length === 0) && (
              <button
                type="button"
                onClick={() => handleDeconstruct(primaryTask)}
                disabled={isAiLoading}
                className="self-start flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-primary/10 hover:bg-primary/15 border border-primary/20 text-xs font-bold text-primary transition-all cursor-pointer disabled:opacity-50"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isAiLoading ? "animate-spin" : ""}`} />
                <span>{isAiLoading ? "Deconstructing task with AI..." : "Break down this task with ADHD AI helper"}</span>
              </button>
            )}

            {aiError && (
              <div className="flex items-center gap-2 text-xs font-semibold text-secondary leading-normal mt-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}
          </div>

          {/* Core Action Targets */}
          <div className="flex flex-col sm:flex-row gap-3 mt-4 pl-3">
            <button
              onClick={() => onCompleteTask(primaryTask.id)}
              className="flex-1 h-14 rounded-2xl bg-primary hover:bg-primary-container text-on-primary font-bold text-sm tracking-wide transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Complete Task</span>
            </button>

            <button
              onClick={() => onShiftToLater(primaryTask.id)}
              className="h-14 px-6 rounded-2xl border border-outline-variant hover:bg-surface-variant/30 text-on-surface-variant hover:text-on-surface font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Shift to Later</span>
            </button>
          </div>
        </article>
      ) : (
        /* Empty/Perfect mind space state */
        <div className="p-12 text-center bg-surface-container-high/20 rounded-[32px] border border-dashed border-outline-variant/30 select-none">
          <CheckCircle2 className="w-12 h-12 text-primary/40 mx-auto mb-4 animate-bounce" />
          <h3 className="text-xl font-bold text-on-surface mb-1">Clear skies</h3>
          <p className="text-sm text-on-surface-variant font-medium max-w-sm mx-auto">
            All caught up! Press <b>Add Task</b> or toggle back to <b>Vibe</b> to set a higher energy and explore more tasks.
          </p>
        </div>
      )}

      {/* Next In Line queue */}
      {nextInLine.length > 0 && (
        <section className="flex flex-col gap-4.5 text-left mt-2">
          <h4 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">
            Next In Line
          </h4>
          <div className="flex flex-col gap-3">
            {nextInLine.map((task) => (
              <div
                key={task.id}
                className="w-full h-18 p-4 rounded-2xl bg-surface-container/60 hover:bg-surface-container border border-outline-variant/20 flex items-center justify-between transition-all"
              >
                <div className="truncate pr-3">
                  <h5 className="font-bold text-on-surface leading-tight truncate">
                    {task.title}
                  </h5>
                  <div className="flex gap-2.5 items-center mt-1 select-none">
                    <span className="text-[10px] uppercase font-bold text-on-surface-variant/70">
                      {spaces.find((s) => s.id === task.spaceId)?.name || "Task"}
                    </span>
                    <span className="text-[10px] font-semibold text-on-surface-variant/40">•</span>
                    <span className="text-[10px] font-bold text-on-surface-variant/60 flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-primary" />
                      ~{task.durationMinutes} min
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onCompleteTask(task.id)}
                  className="w-10 h-10 rounded-full bg-surface-lowest hover:bg-primary/10 border border-outline-variant/30 hover:border-primary/40 flex items-center justify-center text-on-surface-variant hover:text-primary transition-all active:scale-95 cursor-pointer"
                  title="Complete task immediately"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
