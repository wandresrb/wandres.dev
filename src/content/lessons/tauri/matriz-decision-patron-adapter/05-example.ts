// Implementación adaptativa según el runtime
import { invoke } from '@tauri-apps/api/core';
import { esEntornoTauri } from './platform';

export class AlmacenDocumentosAdapter implements AlmacenDocumentos {
  async guardar(id: string, contenido: string): Promise<void> {
    if (esEntornoTauri()) {
      // Entorno de escritorio: Persistencia transaccional en SQLite nativo vía Rust
      await invoke('guardar_documento_db', { id, contenido });
    } else {
      // Entorno web: Almacenamiento local mediante IndexedDB / OPFS
      await guardarEnIndexedDB(id, contenido);
    }
  }

  async leer(id: string): Promise<string> {
    if (esEntornoTauri()) {
      return await invoke<string>('leer_documento_db', { id });
    } else {
      return await leerDeIndexedDB(id);
    }
  }
}
