import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
const win = getCurrentWebviewWindow();

document.getElementById('min').onclick = () => win.minimize();
document.getElementById('max').onclick = () => win.toggleMaximize();
document.getElementById('close').onclick = () => win.close();
