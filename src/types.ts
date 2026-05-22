export interface TaskStep {
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  energyRequired: "low" | "medium" | "high";
  spaceId: string; // maps to Space.id
  status: "active" | "completed" | "shifted" | "later";
  createdAt: string;
  completedAt?: string;
  steps?: TaskStep[]; // Interactive sub-steps
}

export interface Space {
  id: string;
  name: string;
  description: string;
  icon: string; // Lucide icon name
  color: string; // Background gradient class or hover colors
  type: "active" | "gentle" | "dreaming";
  tasksFloating?: number; // computed or manual
}

export interface Vibe {
  energy: "low" | "medium" | "high";
  name: string;
  phrase: string;
}

export interface BrainDumpOrganizedResult {
  empathyNote: string;
  tasks: {
    title: string;
    space: string;
    energy: "low" | "medium" | "high";
    duration: number;
    breakdown: string;
  }[];
}
