// La condicion vive en la escritura, no en un candado previo.
const sql = `
  UPDATE producto SET precio = $1, version = version + 1
  WHERE id = $2 AND version = $3
`
const filas = await db.ejecutar(sql, [precio, id, versionBase])
// cero filas afectadas significa conflicto:
// alguien escribio entre tu lectura y tu escritura
if (filas === 0) throw new Conflicto(id, versionBase)
