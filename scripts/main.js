const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

const iconPath = path.join(__dirname, "..", "styles", "images", "icon.ico");

app.setAppUserModelId("com.minty.bloomnote");

function createWindow() {
  const win = new BrowserWindow({
    width: 1800,
    height: 1000,
    minWidth: 500,
    minHeight: 430,
    resizable: true,
    maximizable: true,
    fullscreenable: false,
    icon: iconPath,
    frame: false, 
    thickFrame: true,
    transparent: false,
    webPreferences: {
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js")
    }
  });

  win.loadFile(path.join(__dirname, "..", "index.html"));

  ipcMain.on("minimize-window", () => {
    win.minimize();
  });

  ipcMain.on("close-window", () => {
    win.close();
  });
}      

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});