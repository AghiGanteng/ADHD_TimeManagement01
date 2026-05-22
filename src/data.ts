import { Space, Task } from "./types";

export const DEFAULT_SPACES: Space[] = [
  {
    id: "space-deep-work",
    name: "Deep Work",
    description: "Intense, focused tasks needing high immersion.",
    icon: "Briefcase",
    color: "from-primary to-tertiary",
    type: "active"
  },
  {
    id: "space-life-admin",
    name: "Life Admin",
    description: "Sustaining, supportive daily routines and chores.",
    icon: "Leaf",
    color: "from-secondary to-secondary-container",
    type: "gentle"
  },
  {
    id: "space-design-system",
    name: "Design System",
    description: "Creative concepts, drafting components or assets.",
    icon: "Palette",
    color: "from-tertiary to-primary-container",
    type: "dreaming"
  }
];

export const DEFAULT_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Draft Client Proposal",
    description: "The core task for our project milestone.",
    durationMinutes: 45,
    energyRequired: "high",
    spaceId: "space-deep-work",
    status: "active",
    createdAt: new Date().toISOString(),
    steps: [
      { title: "Open the client template and save a new copy", completed: false },
      { title: "Fill in the basic client details and objectives", completed: false },
      { title: "Outline the top 3 deliverables with general timeline", completed: false }
    ]
  },
  {
    id: "task-2",
    title: "Review Design Assets",
    description: "Give quick stylistic feedback.",
    durationMinutes: 20,
    energyRequired: "medium",
    spaceId: "space-design-system",
    status: "active", // next in line
    createdAt: new Date().toISOString(),
    steps: []
  },
  {
    id: "task-3",
    title: "Water Indoor Plants",
    description: "Give a quick drink to the peace lilies and pothos.",
    durationMinutes: 10,
    energyRequired: "low",
    spaceId: "space-life-admin",
    status: "active", // next in line
    createdAt: new Date().toISOString(),
    steps: []
  },
  {
    id: "task-4",
    title: "Quick Inbox Triage",
    description: "Check for urgent flags, ignore the clutter.",
    durationMinutes: 15,
    energyRequired: "low",
    spaceId: "space-life-admin",
    status: "active", // next in line
    createdAt: new Date().toISOString(),
    steps: []
  }
];
