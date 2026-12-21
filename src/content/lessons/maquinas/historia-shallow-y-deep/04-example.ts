trabajando: {
  initial: 'editor',
  states: {
    editor: {
      initial: 'escribiendo',
      states: {
        escribiendo: { on: { VISTA_PREVIA: 'previsualizando' } },
        previsualizando: { on: { EDITAR: 'escribiendo' } },
      },
    },
    terminal: { on: { CERRAR: 'editor' } },
    hist: { type: 'history', history: 'deep' }, // pseudoestado de historia
  },
  on: { ABRIR_TERMINAL: '.terminal', BLOQUEAR: 'bloqueado' },
},
bloqueado: {
  on: { DESBLOQUEAR: 'trabajando.hist' }, // restaura el ultimo subestado recordado
},
