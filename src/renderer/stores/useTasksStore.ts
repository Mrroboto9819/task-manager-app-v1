import { defineStore } from "pinia";

export type TaskStatus = string;
export type TaskPriority = "Low" | "Medium" | "High" | "Critical";

export interface Task {
  taskId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  startDate: string;
  estimatedTimeHours: number;
  assignedTo: string;
  tags: string[];
  dependencies: string[];
  creationDate: string;
  lastUpdated: string;
}

type CreateTaskPayload = Omit<
  Task,
  "taskId" | "creationDate" | "lastUpdated"
>;

type UpdateTaskPayload = Partial<CreateTaskPayload>;

const generateId = (): string => {
  if (typeof crypto !== "undefined") {
    if ("randomUUID" in crypto) {
      return crypto.randomUUID();
    }
    if ("getRandomValues" in crypto) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"));
      return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
    }
  }
  const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16));
  return `${hex.slice(0, 8).join("")}-${hex.slice(8, 12).join("")}-${hex.slice(12, 16).join("")}-${hex.slice(16, 20).join("")}-${hex.slice(20, 32).join("")}`;
};

const seedTasks = (): Task[] => {
  const now = new Date();
  const iso = now.toISOString();
  const firstId = generateId();
  const secondId = generateId();
  return [
    {
      taskId: firstId,
      title: "Review sprint backlog",
      description: "Audit the sprint backlog and flag tasks that need more detail.",
      status: "In Progress",
      priority: "High",
      dueDate: now.toISOString().slice(0, 10),
      startDate: now.toISOString().slice(0, 10),
      estimatedTimeHours: 2,
      assignedTo: "You",
      tags: ["Sprint", "Review"],
      dependencies: [],
      creationDate: iso,
      lastUpdated: iso,
    },
    {
      taskId: secondId,
      title: "Design task workflow",
      description: "Draft the workflow for moving tasks across stages in the new UI.",
      status: "To Do",
      priority: "Medium",
      dueDate: new Date(now.getTime() + 3 * 86400000).toISOString().slice(0, 10),
      startDate: now.toISOString().slice(0, 10),
      estimatedTimeHours: 4,
      assignedTo: "Team",
      tags: ["Design", "Workflow"],
      dependencies: [firstId],
      creationDate: iso,
      lastUpdated: iso,
    },
  ];
};

export const useTasksStore = defineStore("tasks", {
  state: () => ({
    tasks: seedTasks() as Task[],
  }),
  getters: {
    taskMap: (state) =>
      state.tasks.reduce<Record<string, Task>>((map, task) => {
        map[task.taskId] = task;
        return map;
      }, {}),
  },
  actions: {
    addTask(payload: CreateTaskPayload) {
      const now = new Date().toISOString();
      const task: Task = {
        ...payload,
        taskId: generateId(),
        creationDate: now,
        lastUpdated: now,
      };
      this.tasks.unshift(task);
      return task;
    },
    updateTask(taskId: string, updates: UpdateTaskPayload) {
      const index = this.tasks.findIndex((task) => task.taskId === taskId);
      if (index === -1) return;
      const updated: Task = {
        ...this.tasks[index],
        ...updates,
        lastUpdated: new Date().toISOString(),
      };
      this.tasks.splice(index, 1, updated);
      return updated;
    },
    removeTask(taskId: string) {
      this.tasks = this.tasks.filter((task) => task.taskId !== taskId);
    },
  },
  persist: true,
});
