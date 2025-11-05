<template>
  <div class="flex h-screen flex-col overflow-hidden bg-stripe-surface text-neutral-900">
    <div class="drag-region flex h-12 shrink-0 items-center justify-between bg-stripe-ink px-4 text-sm text-white ">
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="no-drag inline-flex h-8 w-8 items-center justify-center rounded-md text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          @click="toggleNav"
          aria-label="Toggle navigation"
        >
          <span class="sr-only">Toggle navigation</span>
          <div class="flex flex-col items-center justify-center gap-1">
            <span
              class="block h-0.5 w-4 origin-center rounded-full bg-current transition-transform duration-200"
              :class="isNavOpen ? 'translate-y-1.5 rotate-45' : ''"
            ></span>
            <span
              class="block h-0.5 w-4 origin-center rounded-full bg-current transition-opacity duration-150"
              :class="isNavOpen ? 'opacity-0' : 'opacity-100'"
            ></span>
            <span
              class="block h-0.5 w-4 origin-center rounded-full bg-current transition-transform duration-200"
              :class="isNavOpen ? '-translate-y-1.5 -rotate-45' : ''"
            ></span>
          </div>
        </button>

        <div class="flex items-center gap-2">
          <span class="h-2.5 w-2.5 rounded-full bg-stripe-accent"></span>
          <span class="font-medium tracking-tight">{{ routeTitle }}</span>
        </div>
      </div>

      <div class="no-drag flex items-center gap-1">
        <button
          type="button"
          class="inline-flex h-8 w-8 items-center justify-center rounded-md text-base text-white/80 transition hover:bg-white/10 hover:text-white"
          @click="handleMinimize"
        >
          &minus;
        </button>
        <button
          type="button"
          class="inline-flex h-8 w-8 items-center justify-center rounded-md text-base text-white/80 transition hover:bg-white/10 hover:text-white"
          @click="handleMaximize"
        >
          {{ isMaximized ? "❐" : "□" }}
        </button>
        <button
          type="button"
          class="inline-flex h-8 w-8 items-center justify-center rounded-md text-base text-white/80 transition hover:bg-stripe-danger/80 hover:text-white"
          @click="handleClose"
        >
          ×
        </button>
      </div>
    </div>
    <main class="flex flex-1 min-h-0 flex-col overflow-hidden">
      <RouterView v-slot="{ Component }">
        <component :is="Component" class="flex flex-1 min-h-0 overflow-hidden" />
      </RouterView>
    </main>

    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="isNavOpen"
          class="fixed inset-0 z-40 bg-neutral-900/40 backdrop-blur-sm"
          @click="closeNav"
        ></div>
      </Transition>
    </Teleport>

    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="-translate-x-full"
        enter-to-class="translate-x-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="translate-x-0"
        leave-to-class="-translate-x-full"
      >
        <aside
          v-if="isNavOpen"
          class="fixed left-0 top-0 z-50 h-full w-64 bg-white shadow-2xl ring-1 ring-black/10"
        >
          <div class="flex h-12 items-center justify-between px-4 text-sm font-semibold text-stripe-ink">
            <span>Navigation</span>
            <button
              type="button"
              class="inline-flex h-8 w-8 items-center justify-center rounded-md text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stripe-ink/40"
              @click="closeNav"
              aria-label="Close navigation"
            >
              ×
            </button>
          </div>
          <nav class="flex flex-col gap-1 px-4 py-4 text-sm text-neutral-600">
            <RouterLink
              v-for="item in navigation"
              :key="item.to"
              :to="item.to"
              class="rounded-2xl px-4 py-2 font-medium transition"
              :class="item.to === route.path ? 'bg-stripe-surface text-stripe-ink' : 'hover:bg-neutral-100 hover:text-neutral-800'"
              @click="closeNav"
            >
              {{ item.label }}
            </RouterLink>
          </nav>
        </aside>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const isMaximized = ref(false);
const isNavOpen = ref(false);

const navigation = computed(() => [
  { label: "Tasks", to: "/" },
  { label: "??", to: "/s" },
]);

const routeTitle = computed(() => (route.meta?.title as string) ?? "Task Manager");

const toggleNav = () => {
  isNavOpen.value = !isNavOpen.value;
};

const closeNav = () => {
  isNavOpen.value = false;
};

const handleMinimize = () => {
  void window.appApi.window.minimize();
};

const handleMaximize = async () => {
  const state = await window.appApi.window.toggleMaximize();
  if (state) {
    isMaximized.value = state.isMaximized;
  }
};

const handleClose = () => {
  void window.appApi.window.close();
};

let disposeWindowState: (() => void) | undefined;

onMounted(() => {
  disposeWindowState = window.appApi.window.onStateChange((state) => {
    isMaximized.value = state.isMaximized;
  });
});

onBeforeUnmount(() => {
  disposeWindowState?.();
});

watch(
  () => route.fullPath,
  () => {
    closeNav();
  },
);
</script>
