await invoke('buscar', {
  terminoDeBusqueda: 'x',              // convertido por Tauri
  filtro: { incluir_archivados: true } // NO convertido: es serde
});
