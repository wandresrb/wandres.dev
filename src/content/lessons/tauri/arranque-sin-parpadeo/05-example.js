// en el frontend, cuando la interfaz está lista de verdad
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
await getCurrentWebviewWindow().show();
