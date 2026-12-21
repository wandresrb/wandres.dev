// estado transitorio: decide su destino solo con guards, sin esperar evento
verificando: {
  always: [
    { target: 'admitido', guard: 'cumpleRequisitos' },
    { target: 'rechazado' },   // fallback si el guard falla
  ],
}
