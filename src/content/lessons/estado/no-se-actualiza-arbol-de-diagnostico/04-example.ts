// Mutacion en sitio: el array sigue siendo el mismo objeto.
setLista((l) => { l.push(nuevo); return l }) // misma referencia, cero notificaciones

// Correccion: una referencia nueva por cada version del estado.
setLista((l) => [...l, nuevo])

// El mismo fallo, disfrazado de escritura profunda.
setPerfil((p) => { p.direccion.ciudad = 'Madrid'; return p })
setPerfil((p) => ({ ...p, direccion: { ...p.direccion, ciudad: 'Madrid' } }))
