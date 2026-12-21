async function inferirMedido(env: Env, tarea: string, modelo: string, entradas: object) {
  const inicio = Date.now();
  const salida = await env.AI.run(modelo, entradas);

  env.METRICAS.writeDataPoint({
    blobs: [tarea, modelo],                      // por que funcion y con que modelo
    doubles: [Date.now() - inicio],              // cuanto tardo
    indexes: [tarea],                            // la dimension por la que agregar
  });

  return salida;
}
