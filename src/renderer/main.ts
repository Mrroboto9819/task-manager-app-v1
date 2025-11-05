import { createApp } from "vue";
import App from "./App.vue";
import "./assets/tailwind.css";

import pinia from "./stores/pinia";
import router from "./router";

createApp(App)
  .use(pinia)
  .use(router)
  .mount("#app");
