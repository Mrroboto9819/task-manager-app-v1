/// <reference types="vite/client" />

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, any>;
  export default component;
}

interface Window {
  appApi: {
    ping: () => string;
    window: {
      minimize: () => Promise<void>;
      toggleMaximize: () => Promise<{ isMaximized: boolean } | undefined>;
      close: () => Promise<void>;
      onStateChange: (
        callback: (state: { isMaximized: boolean }) => void,
      ) => () => void;
    };
  };
}
