import { defineStore } from "pinia";

export const DEFAULT_STAGES = [
  "To Do",
  "In Progress",
  "Blocked",
  "Done",
  "Archive",
] as const;

const normalize = (label: string) => label.trim().toLowerCase();

export const useTaskStagesStore = defineStore("task-stages", {
  state: () => ({
    stages: [...DEFAULT_STAGES],
  }),
  actions: {
    addStage(label: string) {
      const name = label.trim();
      if (!name) return false;
      const exists = this.stages.some(
        (stage) => normalize(stage) === normalize(name),
      );
      if (exists) return false;
      this.stages.push(name);
      return true;
    },
    removeStage(label: string) {
      this.stages = this.stages.filter(
        (stage) => normalize(stage) !== normalize(label),
      );
    },
    ensureDefaultStages() {
      const existing = new Set(this.stages.map((stage) => normalize(stage)));
      DEFAULT_STAGES.forEach((stage) => {
        if (!existing.has(normalize(stage))) {
          this.stages.push(stage);
        }
      });
    },
    reset() {
      this.stages = [...DEFAULT_STAGES];
    },
  },
  persist: true,
});
