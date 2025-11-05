import { contextBridge, ipcRenderer } from "electron";

// Expose a tiny API (expand as needed)
contextBridge.exposeInMainWorld("appApi", {
  ping: () => "pong",
  window: {
    minimize: () => ipcRenderer.invoke("window:minimize"),
    toggleMaximize: () => ipcRenderer.invoke("window:maximize"),
    close: () => ipcRenderer.invoke("window:close"),
    onStateChange: (callback: (state: { isMaximized: boolean }) => void) => {
      const handler = (_event: Electron.IpcRendererEvent, state: { isMaximized: boolean }) => {
        callback(state);
      };
      ipcRenderer.on("window:state", handler);
      return () => ipcRenderer.removeListener("window:state", handler);
    },
  },
});
