// ANTES: un nivel que no factoriza nada. Todo patron gana un segmento inutil.
sesion: {
  initial: 'activa',
  states: {
    activa: { initial: 'ocioso', states: { ocioso: {}, trabajando: {} } },
  },
}

// DESPUES: el nivel se va y los patrones se acortan sin perder informacion.
sesion: {
  initial: 'ocioso',
  states: { ocioso: {}, trabajando: {} },
}
