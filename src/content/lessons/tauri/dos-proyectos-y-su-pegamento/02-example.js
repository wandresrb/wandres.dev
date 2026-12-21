// src/lib/puente.js — el único fichero del frontend que sabe de Tauri
const enTauri = '__TAURI_INTERNALS__' in window;

export async function cargarProyecto(id) {
  if (!enTauri) return datosDeEjemplo(id);   // en el navegador, algo razonable
  const { invoke } = await import('@tauri-apps/api/core');
  return invoke('cargar_proyecto', { id });
}
