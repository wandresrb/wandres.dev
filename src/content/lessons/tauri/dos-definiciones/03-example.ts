// TypeScript: la copia, escrita a mano y mantenida por la memoria de alguien
type ProyectoResumen = {
  id: number;
  nombre: string;
  numeroFicheros: number;
};

const p: ProyectoResumen = await invoke('cargar_proyecto', { id });
