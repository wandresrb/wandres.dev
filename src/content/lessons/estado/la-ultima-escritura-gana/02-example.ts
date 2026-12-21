// Escritura ciega: envia el objeto entero y no dice de que version parte.
await api.guardar({ id, titulo, descripcion, etiquetas, precio })

// Ana carga v7, cambia el precio.
// Bruno carga v7, cambia la descripcion.
// Ana guarda: el registro pasa a v8 con precio nuevo y descripcion vieja.
// Bruno guarda: el registro pasa a v9 con descripcion nueva y precio VIEJO.
// El cambio de Ana ha desaparecido y nadie ha visto un error.
