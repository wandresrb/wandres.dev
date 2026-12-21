// Antes: cuatro estados que son un entero, y ningun modo real.
states: {
  paso1: { on: { SIGUIENTE: 'paso2' } },
  paso2: { on: { SIGUIENTE: 'paso3', ATRAS: 'paso1' } },
  paso3: { on: { SIGUIENTE: 'paso4', ATRAS: 'paso2' } },
  paso4: { on: { ATRAS: 'paso3' } },
}

// Despues: el paso es un dato; los estados son los modos que si difieren.
context: { paso: 0, respuestas: {} },
states: {
  editando: {
    on: {
      ATRAS: { actions: 'retroceder', guard: 'noEsElPrimero' },
      SIGUIENTE: { target: 'validando' },
    },
  },
  validando: {
    invoke: { src: 'validarPaso', onDone: 'decidiendo', onError: 'editando' },
  },
  decidiendo: {
    always: [{ target: 'enviando', guard: 'eraElUltimo' }, { target: 'editando', actions: 'avanzar' }],
  },
  enviando: { invoke: { src: 'enviar', onDone: 'enviado', onError: 'fallo_envio' } },
  enviado: { type: 'final' },
  fallo_envio: { on: { REINTENTAR: 'enviando' } },
}
