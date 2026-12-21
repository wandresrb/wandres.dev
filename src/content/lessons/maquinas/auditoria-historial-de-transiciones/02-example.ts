await tx.transicion.create({
  data: {
    procesoId,
    secuencia: fila.revision + 1,
    desde: anterior.value as string,
    hacia: siguiente.value as string,
    evento: evento.type,
    cargaUtil: redactar(evento),
    autorTipo: evento.actor?.tipo ?? 'sistema',
    autorId: evento.actor?.id ?? null,
    correlacionId: contexto.correlacionId,
    modeloVersion: MODELO_VERSION,
    ocurridoEn: new Date(),
  },
})
