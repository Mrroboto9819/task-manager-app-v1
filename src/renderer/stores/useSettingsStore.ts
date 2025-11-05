import { defineStore } from "pinia";

export const useSettingsStore = defineStore("settings", {
  state: () => ({
    theme: "light" as "light" | "dark",
    token: "",
  }),
  actions: {
    setTheme(theme: "light" | "dark") {
      this.theme = theme;
    },
    setToken(token: string) {
      this.token = token;
    },
  },
  // enable persistence
  persist: true,
});

