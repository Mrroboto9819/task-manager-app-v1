import { createRouter, createWebHashHistory, type RouteRecordRaw } from "vue-router";

export const routes: RouteRecordRaw[] = [
  // {
  //   path: "/",
  //   name: "dashboard",
  //   component: () => import("@/renderer/views/DashboardView.vue"),
  //   meta: { title: "Dashboard" },
  // },
  {
    path: "/",
    name: "tasks",
    component: () => import("@/renderer/views/TasksView.vue"),
    meta: { title: "Tasks" },
  },
  // {
  //   path: "/calendar",
  //   name: "calendar",
  //   component: () => import("@/renderer/views/CalendarView.vue"),
  //   meta: { title: "Calendar" },
  // },
  // {
  //   path: "/settings",
  //   name: "settings",
  //   component: () => import("@/renderer/views/SettingsView.vue"),
  //   meta: { title: "Settings" },
  // },
  {
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: () => import("@/renderer/views/NotFoundView.vue"),
    meta: { title: "Not found" },
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = `${to.meta.title} · Task Manager`;
  }
});

export default router;
