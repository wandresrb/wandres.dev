try await executeDistributedTarget(
    on: actorLocal,
    target: RemoteCallTarget(nombreDelObjetivo),
    invocationDecoder: &decoder,
    handler: MiResultHandler(respuesta: canal)
)
