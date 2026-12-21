error("una cadena")                          -- lo habitual
error(404)                                   -- un numero, sin adornos
error({ codigo = "ENOENT", ruta = "/tmp/x" }) -- un error estructurado
