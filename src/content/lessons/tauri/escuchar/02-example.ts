import { listen } from '@tauri-apps/api/event';

const unlisten = await listen<Resumen>('catalogo-actualizado', (e) => {
  pintar(e.payload);
});

// y más tarde, cuando ya no interese
unlisten();
