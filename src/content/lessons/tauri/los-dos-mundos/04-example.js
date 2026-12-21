// BIEN: el core sabe qué fichero es y por qué; el frontend solo pide la acción.
await invoke('cargar_proyecto', { id: proyectoId });
