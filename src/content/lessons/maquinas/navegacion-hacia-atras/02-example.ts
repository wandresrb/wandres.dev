export function crearBorradorDireccion(actor: ActorRefFrom<typeof alta>) {
  const guardado = actor.getSnapshot().context.datos
  const borrador = {
    calle: guardado.calle ?? '',
    ciudad: guardado.ciudad ?? '',
  }
  return {
    borrador,
    escribir: (campo: 'calle' | 'ciudad', valor: string) => {
      borrador[campo] = valor
    },
    continuar: () => actor.send({ type: 'SIGUIENTE', parche: borrador }),
  }
}
