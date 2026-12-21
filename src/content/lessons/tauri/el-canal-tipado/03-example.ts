import { Channel, invoke } from '@tauri-apps/api/core';

const progreso = new Channel<Progreso>();
progreso.onmessage = (m) => {
  if (m.tipo === 'avance') barra.set(m.hechos / m.total);
  if (m.tipo === 'fin')    avisar(`Importados ${m.total}`);
};

await invoke('importar', { ruta, progreso });   // se pasa como un argumento más
