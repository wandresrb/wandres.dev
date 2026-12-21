// El patron de documento indice, que acabaras escribiendo si creces.
// Un documento raiz que solo guarda referencias y metadatos ligeros.
const indice = A.from({
  proyectos: {
    // clave: identificador del documento hijo
    // valor: solo lo que necesitas para listar sin abrirlo
    "automerge:2akvofn6L1o4RMUEMQi7qzwRjKWZ": {
      nombre: new A.ImmutableString("Rediseno del portal"),
      actualizado: new Date(),
      archivado: false,
    },
  },
});

// Cada proyecto vive en su propio documento y se carga solo al abrirlo.
// El coste de esta arquitectura: los metadatos del indice estan
// duplicados y hay que mantenerlos coherentes a mano en cada escritura.
