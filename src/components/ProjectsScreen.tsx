import React, { useState } from "react";
import { Plus, Briefcase, Leaf, Palette, FolderPlus, Compass, CheckCircle2 } from "lucide-react";
import { Space, Task } from "../types";

interface ProjectsScreenProps {
  spaces: Space[];
  tasks: Task[];
  onAddSpace: (space: Omit<Space, "id">) => void;
  onOpenAddTaskFormInView: () => void;
}

export function ProjectsScreen({
  spaces,
  tasks,
  onAddSpace,
  onOpenAddTaskFormInView
}: ProjectsScreenProps) {
  const [showSpaceForm, setShowSpaceForm] = useState(false);
  const [spaceName, setSpaceName] = useState("");
  const [spaceDesc, setSpaceDesc] = useState("");
  const [spaceType, setSpaceType] = useState<"active" | "gentle" | "dreaming">("active");
  const [spaceIcon, setSpaceIcon] = useState("Palette");

  // Helper to map icon string to actual Lucide Icon
  const renderSpaceIcon = (iconName: string) => {
    switch (iconName) {
      case "Briefcase":
        return <Briefcase className="w-5 h-5" />;
      case "Leaf":
        return <Leaf className="w-5 h-5" />;
      default:
        return <Palette className="w-5 h-5" />;
    }
  };

  // Helper to get matching gradient styling for progress bars
  const getGradientClass = (type: string) => {
    switch (type) {
      case "gentle":
        return "from-secondary to-secondary-container";
      case "dreaming":
        return "from-tertiary to-primary-container";
      default:
        return "from-primary to-tertiary";
    }
  };

  const handleSubmitSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spaceName.trim()) return;

    let classColor = "from-primary to-tertiary";
    if (spaceType === "gentle") {
      classColor = "from-secondary to-secondary-container";
    } else if (spaceType === "dreaming") {
      classColor = "from-tertiary to-primary-container";
    }

    onAddSpace({
      name: spaceName,
      description: spaceDesc,
      icon: spaceIcon,
      color: classColor,
      type: spaceType
    });

    setSpaceName("");
    setSpaceDesc("");
    setShowSpaceForm(false);
  };

  return (
    <div className="w-full max-w-[1200px] mx-auto py-4 px-4 flex flex-col gap-6 animate-fade-in pb-20">
      {/* Visual Section Header */}
      <section className="flex justify-between items-end mb-2 text-left">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-on-surface mb-2">Projects</h1>
          <p className="text-sm md:text-base text-on-surface-variant font-medium">Your gentle spaces for focus.</p>
        </div>

        {/* Ambient calming indicator */}
        <div className="hidden md:flex items-center gap-2 text-primary opacity-80 font-semibold select-none">
          <Compass className="w-5 h-5 animate-spin" style={{ animationDuration: "12s" }} />
          <span className="text-xs tracking-wider uppercase">Clear skies</span>
        </div>
      </section>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {spaces.map((space) => {
          // Calculate floating tasks count of this specific space
          const matchTasks = tasks.filter((t) => t.spaceId === space.id && t.status === "active");
          const completedTasks = tasks.filter((t) => t.spaceId === space.id && t.status === "completed");
          const totalTasks = matchTasks.length + completedTasks.length;
          
          // Compute progress pct
          const pct = totalTasks > 0 ? (completedTasks.length / totalTasks) * 100 : 0;
          // Set simulated initial pct matching mockup look (Work: 60%, Life: 30%, Creative: 85%) if no custom tasks completed
          let simulatedPct = pct;
          if (totalTasks === matchTasks.length) {
            if (space.id === "space-deep-work") simulatedPct = 60;
            if (space.id === "space-life-admin") simulatedPct = 30;
            if (space.id === "space-design-system") simulatedPct = 85;
          }

          return (
            <article
              key={space.id}
              className="glass-card rounded-[24px] p-6 flex flex-col gap-5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 text-left relative overflow-hidden"
            >
              <div className="flex justify-between items-start">
                {/* Custom rounded box for icon */}
                <div className={`w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary`}>
                  {renderSpaceIcon(space.icon)}
                </div>

                {/* Status Badge */}
                <span className={`px-3.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border select-none ${
                  space.type === "active"
                    ? "bg-primary/5 text-primary border-primary/10"
                    : space.type === "gentle"
                    ? "bg-secondary/5 text-secondary border-secondary/10"
                    : "bg-tertiary/5 text-tertiary border-tertiary/10"
                }`}>
                  {space.type}
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-on-surface mb-1 tracking-tight">
                  {space.name}
                </h3>
                <p className="text-sm font-semibold text-on-surface-variant leading-relaxed">
                  {space.description}
                </p>
                <span className="text-xs font-bold text-on-surface-variant/60 flex items-center gap-1.5 mt-2.5">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  <span>{matchTasks.length} tasks floating</span>
                </span>
              </div>

              {/* Progress Bar styled as requested (Teal/Green gradient, no anxiety ticks) */}
              <div className="mt-auto pt-2">
                <div className="h-2 w-full bg-surface-lowest rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${getGradientClass(space.type)} rounded-full shadow-[0_0_10px_rgba(79,219,200,0.4)] transition-all`}
                    style={{ width: `${Math.max(simulatedPct, 5)}%` }}
                  />
                </div>
              </div>
            </article>
          );
        })}

        {/* Dynamic New space Creator Inline Trigger */}
        {showSpaceForm ? (
          <form
            onSubmit={handleSubmitSpace}
            className="rounded-[24px] p-6 bg-surface-container border-2 border-dashed border-primary/30 flex flex-col gap-4 text-left animate-slide-in"
          >
            <h4 className="text-lg font-bold text-on-surface">Create New Space</h4>
            
            <div className="flex flex-col gap-1">
              <input
                type="text"
                placeholder="Space Name (e.g., Home Improvement)"
                value={spaceName}
                onChange={(e) => setSpaceName(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-surface-lowest border border-outline-variant text-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary/40 focus:outline-none"
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <input
                type="text"
                placeholder="Brief description of the space..."
                value={spaceDesc}
                onChange={(e) => setSpaceDesc(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-surface-lowest border border-outline-variant text-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary/40 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase">Type</label>
                <select
                  value={spaceType}
                  onChange={(e) => setSpaceType(e.target.value as any)}
                  className="h-10 px-2 rounded-xl bg-surface-lowest border border-outline-variant text-xs text-on-surface"
                >
                  <option value="active">Active (High focus)</option>
                  <option value="gentle">Gentle (Routines)</option>
                  <option value="dreaming">Dreaming (Creative)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase">Icon</label>
                <select
                  value={spaceIcon}
                  onChange={(e) => setSpaceIcon(e.target.value)}
                  className="h-10 px-2 rounded-xl bg-surface-lowest border border-outline-variant text-xs text-on-surface"
                >
                  <option value="Palette">Creative Palette</option>
                  <option value="Briefcase">Corporate Briefcase</option>
                  <option value="Leaf">Gardening Leaf</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 mt-1">
              <button
                type="button"
                onClick={() => setShowSpaceForm(false)}
                className="px-3 py-1.5 text-xs font-bold text-on-surface-variant hover:text-on-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-primary text-on-primary font-bold text-xs"
              >
                Save Space
              </button>
            </div>
          </form>
        ) : (
          /* Add New Placeholder trigger */
          <button
            onClick={() => setShowSpaceForm(true)}
            className="rounded-[24px] p-6 flex flex-col items-center justify-center gap-4 border-2 border-dashed border-outline-variant/30 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 min-h-[220px] text-on-surface-variant hover:text-primary cursor-pointer group"
          >
            <FolderPlus className="w-12 h-12 stroke-[1.2] group-hover:scale-110 transition-transform" />
            <span className="text-xl font-bold tracking-tight">New Space</span>
          </button>
        )}
      </div>

      {/* FAB button shown prominently in active container space */}
      <button
        onClick={onOpenAddTaskFormInView}
        className="fixed bottom-[84px] md:bottom-8 right-5 md:right-8 w-16 h-16 rounded-[22px] bg-primary text-on-primary shadow-lg shadow-primary/25 hover:shadow-primary/45 flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-300 z-40 cursor-pointer"
        title="Add task immediately"
      >
        <Plus className="w-8 h-8 stroke-[2.5]" />
      </button>
    </div>
  );
}
