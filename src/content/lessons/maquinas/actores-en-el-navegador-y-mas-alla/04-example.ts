// Un actor duradero: identidad derivable, estado colocado, turno protegido.
export class Sala {
  private estado: DurableObjectState
  constructor(estado: DurableObjectState) {
    this.estado = estado
  }

  async fetch(peticion: Request): Promise<Response> {
    const evento = await peticion.json()
    // La lectura y la escritura ocurren dentro del mismo turno logico:
    // los mensajes que lleguen mientras tanto quedan encolados por la plataforma.
    const votos = (await this.estado.storage.get<number>('votos')) ?? 0
    await this.estado.storage.put('votos', votos + 1)
    return Response.json({ votos: votos + 1, evento })
  }
}

// La direccion se calcula, no se consulta a ningun directorio.
const referencia = (env: Env, nombre: string) =>
  env.SALAS.get(env.SALAS.idFromName(nombre))
