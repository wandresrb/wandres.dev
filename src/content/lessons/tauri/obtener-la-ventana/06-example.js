import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';

const win = getCurrentWebviewWindow();
await win.setTitle('Catálogo — proyecto abierto');
await win.maximize();
