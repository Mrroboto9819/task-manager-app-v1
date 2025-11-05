import { app, BrowserWindow, ipcMain } from "electron";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Robust dev detection
const isDev = !app.isPackaged;
// Fallback URL in case VITE_DEV_SERVER_URL isn't injected
const devUrl = process.env.VITE_DEV_SERVER_URL ?? "http://localhost:5173";

let win: BrowserWindow | null = null;

const hasInstanceLock = app.requestSingleInstanceLock();

if (!hasInstanceLock) {
  app.quit();
  process.exit(0);
}

app.on("second-instance", () => {
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
  } else {
    void createWindow();
  }
});

async function createWindow() {
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
    return;
  }

  win = new BrowserWindow({
    width: 1000,
    height: 700,
    frame: false,
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "hidden",
    webPreferences: {
      preload: isDev
        ? join(process.cwd(), "dist/preload/index.mjs")
        : join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // console.log(isDev, "<-- dev")

  if (isDev) {
    await win.loadURL(devUrl);
  } else {
    await win.loadFile(join(__dirname, "../renderer/index.html"));
  }
  win.webContents.openDevTools();

  win.on("closed", () => (win = null));

  const emitWindowState = () => {
    win?.webContents.send("window:state", {
      isMaximized: !!win?.isMaximized(),
    });
  };

  win.on("maximize", emitWindowState);
  win.on("unmaximize", emitWindowState);
  win.on("focus", emitWindowState);
  win.on("blur", emitWindowState);
}

app.whenReady().then(createWindow).catch(console.error);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (!win) void createWindow();
});

ipcMain.handle("window:minimize", () => {
  win?.minimize();
});

ipcMain.handle("window:maximize", () => {
  if (!win) return;
  if (win.isMaximized()) {
    win.unmaximize();
  } else {
    win.maximize();
  }
  return { isMaximized: win.isMaximized() };
});

ipcMain.handle("window:close", () => {
  win?.close();
});
