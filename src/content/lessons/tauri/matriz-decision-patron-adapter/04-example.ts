// src/lib/platform.ts: Detección segura del entorno de ejecución
export function esEntornoTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

// Contrato de abstracción para el almacenamiento
export interface AlmacenDocumentos {
  guardar(id: string, contenido: string): Promise<void>;
  leer(id: string): Promise<string>;
}
