val cfg = requireNotNull(config) { "falta la configuracion del cliente" }
val ses = checkNotNull(sesion) { "invariante roto: sesion nula tras autenticar" }
