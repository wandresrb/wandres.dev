// TypeScript comprueba todo salvo lo único que importa: que esto sea verdad.
const p = (await invoke('cargar_proyecto', { id })) as ProyectoResumen;
