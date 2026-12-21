// El criterio hecho explicito en la definicion de cada coleccion.
type PoliticaDeReplica =
  | { modo: 'replica'; motivo: 'audiencia estable' }
  | { modo: 'cache'; caducidadHoras: number }   // audiencia inestable
  | { modo: 'remoto'; motivo: 'auditoria de lectura obligatoria' };

const politicas = {
  notasPersonales: { modo: 'replica', motivo: 'audiencia estable' },
  expedienteCliente: { modo: 'cache', caducidadHoras: 8 },
  historialClinico: { modo: 'remoto', motivo: 'auditoria de lectura obligatoria' },
} satisfies Record<string, PoliticaDeReplica>;
// Declararlo asi obliga a justificar cada replica en el momento de crearla.
