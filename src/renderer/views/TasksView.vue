<template>
  <section class="mx-auto flex w-full max-w-content-lg flex-1 min-h-0 flex-col space-y-6 overflow-hidden px-6 py-8">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-3xl font-semibold text-neutral-900">Task in lists</h1>
        <p class="max-w-prose text-sm text-neutral-500">
          Manage items across columns, add new queues, and archive finished work without leaving the board.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          class="btn btn-secondary h-11 w-11 rounded-2xl p-0"
          title="Add column"
          aria-label="Add column"
          @click="openStageModal"
        >
          <Kanban class="h-5 w-5" />
          <span class="sr-only">Add column</span>
        </button>
        <button
          type="button"
          class="btn btn-primary h-11 w-11 rounded-2xl p-0"
          title="New task"
          aria-label="New task"
          @click="openCreateModal"
        >
          <Plus class="h-5 w-5" />
          <span class="sr-only">New task</span>
        </button>
      </div>
    </div>

    <div class="flex-1 min-h-0 overflow-hidden">
      <div class="flex h-full min-h-0 min-w-max gap-4 overflow-auto pb-4">
        <div
          v-for="status in boardStatuses"
          :key="status"
          class="flex h-full w-[24rem] min-w-[24rem] flex-shrink-0 flex-col rounded-3xl border border-neutral-200 bg-white/80 p-4 shadow-card lg:w-[28rem] lg:min-w-[28rem]"
        >
          <header class="flex items-center justify-between pb-3">
            <div class="flex items-center gap-2">
              <span
                class="h-2.5 w-2.5 rounded-full"
                :class="statusDotClass(status)"
              ></span>
              <span class="text-sm font-semibold text-neutral-700 uppercase tracking-wide">
                {{ status }}
              </span>
            </div>
            <span class="text-xs text-neutral-400">
              {{ tasksByStatus[status]?.length ?? 0 }} {{ (tasksByStatus[status]?.length ?? 0) === 1 ? "task" : "tasks" }}
            </span>
          </header>

          <div class="flex-1 pr-1">
            <TransitionGroup
              tag="div"
              class="space-y-3"
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="opacity-0 -translate-y-2"
              enter-to-class="opacity-100 translate-y-0"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="opacity-100 translate-y-0"
              leave-to-class="opacity-0 translate-y-2"
            >
              <article
                v-for="task in tasksByStatus[status]"
                :key="task.taskId"
                class="space-y-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm ring-1 ring-black/5"
              >
                <div class="flex items-start justify-between gap-3">
                  <div class="space-y-1">
                    <h3 class="text-lg font-semibold text-neutral-900">{{ task.title }}</h3>
                    <p class="text-sm text-neutral-500">
                      {{ task.description || "No description provided." }}
                    </p>
                  </div>
                  <span class="badge" :class="priorityClass(task.priority)">
                    {{ task.priority }}
                  </span>
                </div>

                <dl class="grid gap-3 text-xs text-neutral-500 md:grid-cols-1">
                  <div class="space-y-1">
                    <dt class="font-medium text-neutral-600">Assigned to</dt>
                    <dd class="text-neutral-900 text-sm">{{ task.assignedTo || "Unassigned" }}</dd>
                  </div>
                  <div class="space-y-1">
                    <dt class="font-medium text-neutral-600">Schedule</dt>
                    <dd class="text-neutral-900 text-sm">
                      {{ formatDate(task.startDate) }} → {{ formatDate(task.dueDate) }}
                    </dd>
                  </div>
                  <div class="space-y-1">
                    <dt class="font-medium text-neutral-600">Estimate</dt>
                    <dd class="text-neutral-900 text-sm">{{ formatDuration(task.estimatedTimeHours) }}</dd>
                  </div>
                  <div class="space-y-1">
                    <dt class="font-medium text-neutral-600">Updated</dt>
                    <dd class="text-neutral-900 text-sm">{{ formatTimestamp(task.lastUpdated) }}</dd>
                  </div>
                </dl>

                <div class="flex flex-wrap items-center gap-2">
                  <span v-if="task.tags.length === 0" class="text-xs text-neutral-400">No tags</span>
                  <span
                    v-for="tag in task.tags"
                    :key="tag"
                    class="badge bg-stripe-surface"
                  >
                    #{{ tag }}
                  </span>
                </div>

                <!-- <div class="space-y-2 rounded-2xl bg-neutral-50 p-3">
                  <span class="text-xs font-medium uppercase tracking-wide text-neutral-500">Dependencies</span>
                  <div class="flex flex-wrap gap-2">
                    <span v-if="task.dependencies.length === 0" class="text-xs text-neutral-400">None</span>
                    <span
                      v-for="dep in task.dependencies"
                      :key="dep"
                      class="badge bg-white"
                    >
                      {{ dependencyTitle(dep) }}
                    </span>
                  </div>
                </div> -->

                <div class="space-y-3">
                  <div class="flex flex-wrap items-center gap-3 text-xs font-medium text-neutral-500">
                    <label class="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 shadow-sm">
                      <ArrowDownUp class="h-4 w-4 text-neutral-400" />
                      <span class="uppercase tracking-wide">Status</span>
                      <select
                        :value="task.status"
                        class="bg-transparent text-neutral-700 outline-none cursor-pointer"
                        aria-label="Quick change status"
                        @change="handleQuickStatusChange(task, $event)"
                      >
                        <option v-for="option in stageOptions" :key="option" :value="option">
                          {{ option }}
                        </option>
                      </select>
                    </label>
                    <label class="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 shadow-sm">
                      <Flag class="h-4 w-4 text-neutral-400" />
                      <span class="uppercase tracking-wide">Priority</span>
                      <select
                        :value="task.priority"
                        class="bg-transparent text-neutral-700 outline-none cursor-pointer"
                        aria-label="Quick change priority"
                        @change="handleQuickPriorityChange(task, $event)"
                      >
                        <option v-for="option in priorities" :key="option" :value="option">
                          {{ option }}
                        </option>
                      </select>
                    </label>
                    <button
                      type="button"
                      class="text-[11px] font-semibold uppercase tracking-wide text-neutral-400 transition hover:text-neutral-600"
                      @click="cycleStatus(task)"
                    >
                      Move to {{ nextStatusLabel(task.status) }}
                    </button>
                  </div>

                  <div class="flex gap-2">
                    <button
                      type="button"
                      class="btn btn-secondary h-9 w-9 p-0"
                      title="Edit task"
                      aria-label="Edit task"
                      @click="openEditModal(task.taskId)"
                    >
                      <Pencil class="h-4 w-4" />
                      <span class="sr-only">Edit task</span>
                    </button>
                    <button
                      v-if="!isArchiveStatus(task.status)"
                      type="button"
                      class="btn btn-secondary h-9 w-9 p-0"
                      title="Archive task"
                      aria-label="Archive task"
                      @click="moveTaskToArchive(task)"
                    >
                      <ArchiveIcon class="h-4 w-4" />
                      <span class="sr-only">Archive task</span>
                    </button>
                    <button
                      type="button"
                      class="btn h-9 w-9 p-0 bg-stripe-danger/10 text-stripe-danger shadow-sm hover:-translate-y-0.5 hover:bg-stripe-danger/20 focus-visible:ring-stripe-danger/40"
                      title="Delete task"
                      aria-label="Delete task"
                      @click="removeTask(task.taskId)"
                    >
                      <Trash2 class="h-4 w-4" />
                      <span class="sr-only">Delete task</span>
                    </button>
                  </div>
                </div>
              </article>
            </TransitionGroup>

            <div v-if="(tasksByStatus[status]?.length ?? 0) === 0" class="mt-4 flex min-h-[8rem] items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/70 p-6 text-center text-sm text-neutral-400">
              No tasks yet
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <Teleport to="body">
    <Transition
      appear
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="isStageModalOpen" class="fixed inset-0 z-40">
        <Transition
          appear
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div
            v-if="isStageModalOpen"
            class="absolute inset-0 bg-neutral-900/50 backdrop-blur-sm"
            @click="closeStageModal"
          ></div>
        </Transition>
        <Transition
          v-if="isStageModalOpen"
          appear
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 translate-y-4 scale-95"
          enter-to-class="opacity-100 translate-y-0 scale-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 translate-y-0 scale-100"
          leave-to-class="opacity-0 translate-y-4 scale-95"
        >
          <div
            class="relative z-10 mx-auto flex min-h-full w-full max-w-lg items-center justify-center overflow-hidden p-4 sm:p-6"
          >
            <div class="w-full max-h-[90vh] overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">
              <div class="flex items-center justify-between gap-4 border-b border-neutral-100 bg-neutral-50/70 px-6 py-5 sm:px-8">
                <div class="flex items-start gap-3">
                  <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-stripe-ink/10 text-stripe-ink">
                    <component :is="stageModalIcon" class="h-6 w-6" />
                  </div>
                  <div>
                    <span class="badge mb-2">Columns</span>
                    <h2 class="text-xl font-semibold text-neutral-900">Add a new queue</h2>
                    <p class="text-xs text-neutral-500">
                      Use the defaults below or create your own column name.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  class="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-600"
                  @click="closeStageModal"
                >
                  <X class="h-5 w-5" />
                  <span class="sr-only">Close modal</span>
                </button>
              </div>

              <div class="max-h-[calc(90vh-5rem)] overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
                <div class="space-y-6">
                  <section class="space-y-3">
                    <div>
                      <h3 class="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                        Default statuses
                      </h3>
                      <p class="text-xs text-neutral-400">
                        Tap any option to add it instantly.
                      </p>
                    </div>
                    <div class="flex flex-wrap gap-2">
                      <button
                        v-for="preset in defaultStagePresets"
                        :key="preset.label"
                        type="button"
                        class="btn btn-secondary px-4 py-2 text-xs"
                        :class="preset.exists ? 'opacity-60 cursor-not-allowed' : ''"
                        :disabled="preset.exists"
                        @click="addDefaultStage(preset.label)"
                      >
                        <component :is="stageIconFor(preset.label)" class="h-4 w-4" />
                        <span>{{ preset.label }}</span>
                        <span
                          v-if="preset.exists"
                          class="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-neutral-500"
                        >
                          <CheckCircle2 class="h-3 w-3" />
                          <span>Added</span>
                        </span>
                      </button>
                    </div>
                    <p v-if="stageModalFeedback" class="text-xs text-stripe-success">
                      {{ stageModalFeedback }}
                    </p>
                  </section>

                  <form class="space-y-4" @submit.prevent="handleStageSubmit">
                    <label class="space-y-2">
                      <span class="text-sm font-medium text-neutral-700">Custom column name</span>
                      <input
                        v-model="stageModalLabel"
                        class="input"
                        placeholder="e.g. QA Review"
                      />
                    </label>
                    <p v-if="stageModalError" class="text-sm text-stripe-danger">
                      {{ stageModalError }}
                    </p>
                    <div class="flex flex-wrap gap-3">
                      <button type="submit" class="btn btn-primary">
                        Save column
                      </button>
                      <button type="button" class="btn btn-secondary" @click="closeStageModal">
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>

  <Teleport to="body">
    <Transition
      appear
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="isModalOpen" class="fixed inset-0 z-50">
        <Transition
          appear
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div
            v-if="isModalOpen"
            class="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm"
            @click="closeModal"
          ></div>
        </Transition>
        <Transition
          v-if="isModalOpen"
          appear
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 translate-y-4 scale-95"
          enter-to-class="opacity-100 translate-y-0 scale-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 translate-y-0 scale-100"
          leave-to-class="opacity-0 translate-y-4 scale-95"
        >
          <div
            class="relative z-10 mx-auto flex min-h-full w-full max-w-3xl items-center justify-center overflow-hidden p-4 sm:p-6"
          >
            <div class="w-full max-h-[90vh] overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">
              <div class="flex items-center justify-between gap-4 border-b border-neutral-100 bg-neutral-50/70 px-6 py-5 sm:px-8">
                <div class="flex items-start gap-3">
                  <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-stripe-ink/10 text-stripe-ink">
                    <component :is="modalIcon" class="h-6 w-6" />
                  </div>
                  <div>
                    <span class="badge mb-2">{{ modalBadgeLabel }}</span>
                    <h2 class="text-2xl font-semibold text-neutral-900">{{ modalTitle }}</h2>
                    <p class="text-xs text-neutral-500">
                      Capture key details quickly. You can fine-tune status and priority later.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  class="inline-flex h-10 w-10 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-600"
                  @click="closeModal"
                >
                  <X class="h-5 w-5" />
                  <span class="sr-only">Close modal</span>
                </button>
              </div>

              <div class="max-h-[calc(90vh-5rem)] overflow-y-auto px-6 py-6 sm:px-8 sm:py-8">
                <form class="space-y-5" @submit.prevent="handleSubmit">
                  <div class="grid gap-4 md:grid-cols-2">
                    <label class="space-y-2">
                      <span class="text-sm font-medium text-neutral-700">Title</span>
                      <input
                        v-model="form.title"
                        class="input"
                        placeholder="Design the dashboard layout"
                        required
                      />
                    </label>

                    <label class="space-y-2">
                      <span class="text-sm font-medium text-neutral-700">Assigned to</span>
                      <input
                        v-model="form.assignedTo"
                        class="input"
                        placeholder="Jordan UX"
                      />
                    </label>
                  </div>

                  <label class="space-y-2">
                    <span class="text-sm font-medium text-neutral-700">Description</span>
                    <textarea
                      v-model="form.description"
                      class="input min-h-[120px] resize-y"
                      placeholder="Explain the scope and deliverables for the task."
                    ></textarea>
                  </label>

                  <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <label class="space-y-2">
                      <span class="text-sm font-medium text-neutral-700">Status</span>
                      <select v-model="form.status" class="input">
                        <option v-for="option in stageOptions" :key="option" :value="option">
                          {{ option }}
                        </option>
                      </select>
                    </label>

                    <label class="space-y-2">
                      <span class="text-sm font-medium text-neutral-700">Priority</span>
                      <select v-model="form.priority" class="input">
                        <option v-for="option in priorities" :key="option" :value="option">
                          {{ option }}
                        </option>
                      </select>
                    </label>

                    <label class="space-y-2">
                      <span class="text-sm font-medium text-neutral-700">Estimated hours</span>
                      <input
                        v-model.number="form.estimatedTimeHours"
                        type="number"
                        min="0"
                        step="0.25"
                        class="input"
                      />
                    </label>

                    <label class="space-y-2">
                      <span class="text-sm font-medium text-neutral-700">Start date</span>
                      <input v-model="form.startDate" type="date" class="input" />
                    </label>

                    <label class="space-y-2">
                      <span class="text-sm font-medium text-neutral-700">Due date</span>
                      <input v-model="form.dueDate" type="date" class="input" />
                    </label>

                    <label class="space-y-2">
                      <span class="text-sm font-medium text-neutral-700">Tags (comma separated)</span>
                      <input
                        v-model="form.tags"
                        class="input"
                        placeholder="Project X, Urgent, Backend"
                      />
                    </label>

                    <!-- <label class="space-y-2 md:col-span-2 xl:col-span-3">
                    <span class="text-sm font-medium text-neutral-700">Dependencies</span>
                    <select
                      v-model="form.dependencies"
                      multiple
                      class="input h-32"
                    >
                      <option
                        v-for="task in dependencyOptions"
                        :key="task.taskId"
                        :value="task.taskId"
                      >
                        {{ task.title }}
                      </option>
                    </select>
                    <span class="text-xs text-neutral-400">Hold Ctrl/Cmd to select multiple tasks.</span>
                  </label> -->
                  </div>

                  <div class="flex flex-wrap gap-3">
                    <button type="submit" class="btn btn-primary">
                      {{ editingTaskId ? "Save changes" : "Add task" }}
                    </button>
                    <button type="button" class="btn btn-secondary" @click="closeModal">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch, type Component } from "vue";
import {
  useTasksStore,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from "@/renderer/stores/useTasksStore";
import {
  useTaskStagesStore,
  DEFAULT_STAGES,
} from "@/renderer/stores/useTaskStagesStore";
import {
  Archive as ArchiveIcon,
  ArrowDownUp,
  CheckCircle2,
  ClipboardPen,
  ClipboardPlus,
  Kanban,
  KanbanSquare,
  ListTodo,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
  Flag,
} from "lucide-vue-next";

const tasksStore = useTasksStore();
const stagesStore = useTaskStagesStore();

const tasks = computed(() => tasksStore.tasks);

const stageOptions = computed(() => stagesStore.stages);

const ARCHIVE_STAGE =
  DEFAULT_STAGES.find((stage) => stage.toLowerCase() === "archive") ?? "Archive";

const boardStatuses = computed(() => {
  const base = [...stageOptions.value];
  const extras = tasks.value
    .map((task) => task.status)
    .filter((status) => status && !base.includes(status));
  return [...base, ...new Set(extras)];
});

const tasksByStatus = computed<Record<string, Task[]>>(() => {
  const bucket: Record<string, Task[]> = {};
  boardStatuses.value.forEach((status) => {
    bucket[status] = [];
  });
  tasks.value.forEach((task) => {
    if (!bucket[task.status]) {
      bucket[task.status] = [];
    }
    bucket[task.status].push(task);
  });
  return bucket;
});

const priorities: TaskPriority[] = ["Low", "Medium", "High", "Critical"];

const editingTaskId = ref<string | null>(null);
const isModalOpen = ref(false);
const isStageModalOpen = ref(false);

const form = reactive({
  title: "",
  description: "",
  status: "" as TaskStatus,
  priority: priorities[1] as TaskPriority,
  dueDate: new Date().toISOString().slice(0, 10),
  startDate: new Date().toISOString().slice(0, 10),
  estimatedTimeHours: 1,
  assignedTo: "",
  tags: "",
  dependencies: [] as string[],
});

const modalTitle = computed(() =>
  editingTaskId.value ? "Update task details" : "Create a new task",
);

const modalIcon = computed(() => (editingTaskId.value ? ClipboardPen : ClipboardPlus));
const modalBadgeLabel = computed(() =>
  editingTaskId.value ? "Edit task" : "New task",
);

const stageModalLabel = ref("");
const stageModalError = ref("");
const stageModalFeedback = ref("");
const stageModalIcon = KanbanSquare;

const normalizeStatus = (value: string) => value.trim().toLowerCase();

const defaultStagePresets = computed(() =>
  DEFAULT_STAGES.map((label) => {
    const exists = stageOptions.value.some(
      (stage) => stage.toLowerCase() === label.toLowerCase(),
    );
    return {
      label,
      exists,
    };
  }),
);

const stagePresetIconMap: Record<string, Component> = {
  [normalizeStatus("To Do")]: ListTodo,
  [normalizeStatus("In Progress")]: Loader2,
  [normalizeStatus("Blocked")]: KanbanSquare,
  [normalizeStatus("Done")]: CheckCircle2,
  [normalizeStatus("Archive")]: ArchiveIcon,
};

const stageIconFor = (label: string) => {
  return stagePresetIconMap[normalizeStatus(label)] ?? Kanban;
};

const isArchiveStatus = (status: string) =>
  normalizeStatus(status) === normalizeStatus(ARCHIVE_STAGE);

watch(
  () => stageOptions.value,
  (stages) => {
    if (stages.length === 0) return;
    if (!stages.includes(form.status)) {
      form.status = stages[0] as TaskStatus;
    }
  },
  { immediate: true },
);

const resetStageModal = () => {
  stageModalLabel.value = "";
  stageModalError.value = "";
  stageModalFeedback.value = "";
};

const openStageModal = () => {
  stagesStore.ensureDefaultStages();
  resetStageModal();
  isStageModalOpen.value = true;
};

const closeStageModal = () => {
  isStageModalOpen.value = false;
  resetStageModal();
};

const addStageFromModal = (label: string) => {
  const name = label.trim();
  if (!name) {
    stageModalError.value = "Please enter a column name.";
    stageModalFeedback.value = "";
    return false;
  }
  const ok = stagesStore.addStage(name);
  if (!ok) {
    stageModalError.value = "Column already exists or name is invalid.";
    stageModalFeedback.value = "";
    return false;
  }
  stageModalError.value = "";
  stageModalFeedback.value = `"${name}" column added.`;
  stageModalLabel.value = "";
  return true;
};

const handleStageSubmit = () => {
  if (addStageFromModal(stageModalLabel.value)) {
    closeStageModal();
  }
};

const addDefaultStage = (label: string) => {
  if (!addStageFromModal(label)) return;
};

const dependencyOptions = computed(() =>
  tasks.value.filter((task) => task.taskId !== editingTaskId.value),
);

const statusDotClass = (status: TaskStatus) => {
  const match = status.toLowerCase();
  if (match.includes("progress")) return "bg-stripe-accent";
  if (match.includes("block")) return "bg-stripe-danger";
  if (match.includes("done") || match.includes("complete")) return "bg-stripe-success";
  if (match.includes("todo") || match.includes("backlog")) return "bg-neutral-300";
  return "bg-neutral-300";
};

const priorityClass = (priority: TaskPriority) => {
  switch (priority) {
    case "Low":
      return "bg-neutral-100 text-neutral-600";
    case "Medium":
      return "bg-stripe-light/20 text-stripe";
    case "High":
      return "bg-stripe-accent/10 text-stripe-ink";
    case "Critical":
      return "bg-stripe-danger/10 text-stripe-danger";
    default:
      return "bg-neutral-100 text-neutral-600";
  }
};

const nextStatusLabel = (status: TaskStatus) => {
  const stages = stageOptions.value;
  if (stages.length === 0) return status;
  const currentIndex = stages.indexOf(status);
  if (currentIndex === -1) return stages[0];
  return stages[(currentIndex + 1) % stages.length];
};

const formatDate = (date: string) => {
  if (!date) return "No date";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
};

const formatTimestamp = (date: string) => {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).format(new Date(date));
};

const formatDuration = (hours: number) => {
  if (!hours) return "No estimate";
  const whole = Math.floor(hours);
  const fractional = hours - whole;
  const minutes = Math.round(fractional * 60);
  if (whole === 0) {
    return `${minutes} min`;
  }
  if (minutes === 0) {
    return `${whole}h`;
  }
  return `${whole}h ${minutes}m`;
};

const dependencyTitle = (taskId: string) => {
  return tasksStore.taskMap[taskId]?.title ?? taskId;
};

const resetForm = () => {
  editingTaskId.value = null;
  form.title = "";
  form.description = "";
  form.status = (stageOptions.value[0] ?? "") as TaskStatus;
  form.priority = priorities[1];
  form.startDate = new Date().toISOString().slice(0, 10);
  form.dueDate = new Date().toISOString().slice(0, 10);
  form.estimatedTimeHours = 1;
  form.assignedTo = "";
  form.tags = "";
  form.dependencies = [];
};

const openCreateModal = () => {
  resetForm();
  isModalOpen.value = true;
};

const openEditModal = (taskId: string) => {
  beginEdit(taskId);
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  resetForm();
};

const handleSubmit = () => {
  const cleanTags = form.tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  const status = form.status || (stageOptions.value[0] as TaskStatus);

  const payload = {
    title: form.title.trim(),
    description: form.description.trim(),
    status,
    priority: form.priority,
    dueDate: form.dueDate,
    startDate: form.startDate,
    estimatedTimeHours: Number(form.estimatedTimeHours) || 0,
    assignedTo: form.assignedTo.trim(),
    tags: cleanTags,
    dependencies: [...form.dependencies],
  };

  if (!payload.title) {
    return;
  }

  if (editingTaskId.value) {
    tasksStore.updateTask(editingTaskId.value, payload);
  } else {
    tasksStore.addTask(payload);
  }

  closeModal();
};

const beginEdit = (taskId: string) => {
  const task = tasksStore.taskMap[taskId];
  if (!task) return;
  editingTaskId.value = task.taskId;
  form.title = task.title;
  form.description = task.description;
  form.status = task.status;
  form.priority = task.priority;
  form.dueDate = task.dueDate;
  form.startDate = task.startDate;
  form.estimatedTimeHours = task.estimatedTimeHours;
  form.assignedTo = task.assignedTo;
  form.tags = task.tags.join(", ");
  form.dependencies = [...task.dependencies];
  if (!stageOptions.value.includes(form.status)) {
    form.status = (stageOptions.value[0] ?? form.status) as TaskStatus;
  }
};

const removeTask = (taskId: string) => {
  const task = tasksStore.taskMap[taskId];
  if (!task) return;
  const confirmed = window.confirm(`Remove task "${task.title}"?`);
  if (!confirmed) return;
  tasksStore.removeTask(taskId);
  if (editingTaskId.value === taskId) {
    resetForm();
    isModalOpen.value = false;
  }
};

const cycleStatus = (task: Task) => {
  const stages = stageOptions.value;
  if (stages.length === 0) return;
  const next = nextStatusLabel(task.status);
  tasksStore.updateTask(task.taskId, { status: next });
};

const ensureArchiveStage = () => {
  if (
    stageOptions.value.some(
      (stage) => normalizeStatus(stage) === normalizeStatus(ARCHIVE_STAGE),
    )
  ) {
    return;
  }
  stagesStore.addStage(ARCHIVE_STAGE);
};

const moveTaskToArchive = (task: Task) => {
  if (isArchiveStatus(task.status)) return;
  ensureArchiveStage();
  tasksStore.updateTask(task.taskId, { status: ARCHIVE_STAGE });
};

const handleQuickStatusChange = (task: Task, event: Event) => {
  const target = event.target as HTMLSelectElement;
  const next = target.value as TaskStatus;
  if (!next || next === task.status) return;
  tasksStore.updateTask(task.taskId, { status: next });
};

const handleQuickPriorityChange = (task: Task, event: Event) => {
  const target = event.target as HTMLSelectElement;
  const next = target.value as TaskPriority;
  if (!next || next === task.priority) return;
  tasksStore.updateTask(task.taskId, { priority: next });
};

let keydownHandler: ((event: KeyboardEvent) => void) | null = null;

onMounted(() => {
  stagesStore.ensureDefaultStages();
  if (stageOptions.value.length === 0) {
    stagesStore.addStage("To Do");
  }
  keydownHandler = (event: KeyboardEvent) => {
    if (event.key === "Escape" && isModalOpen.value) {
      closeModal();
    }
  };
  window.addEventListener("keydown", keydownHandler);
});

onBeforeUnmount(() => {
  if (keydownHandler) {
    window.removeEventListener("keydown", keydownHandler);
  }
});
</script>
