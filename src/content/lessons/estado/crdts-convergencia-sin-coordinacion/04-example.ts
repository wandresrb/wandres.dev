// La fusion solo mira dos estados. No consulta historia ni pide permiso.
function merge(a: Doc, b: Doc): Doc {
  const r = new Map(a)
  for (const [id, at] of b) {
    const mio = r.get(id)
    // union de atomos y disyuncion de borrados: max en un semirreticulo
    if (!mio) r.set(id, { ...at })
    else mio.vivo = mio.vivo && at.vivo
  }
  return r
}
