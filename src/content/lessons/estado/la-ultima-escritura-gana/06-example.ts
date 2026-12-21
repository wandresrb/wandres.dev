// El cliente declara de que version parte.
const r = await api.guardar({ id, version: 7, campos: { precio: 1290 } })
if (r.status === 409) {
  const actual = await api.leer(id)       // trae la version 8
  mostrarConflicto({ mia: borrador, suya: actual })
}
