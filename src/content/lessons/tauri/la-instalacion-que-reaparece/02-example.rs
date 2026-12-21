// el fichero lleva su versión dentro, y se lee la que sea
match version_del_fichero(&datos)? {
    1 => convertir_v1_a_actual(datos),
    2 => convertir_v2_a_actual(datos),
    3 => leer_actual(datos),
    v => Err(Error::FormatoDeVersionPosterior(v)),
}
