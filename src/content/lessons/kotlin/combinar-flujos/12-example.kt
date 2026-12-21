// La duda típica, resuelta por la relación y no por la forma:
combine(idioma, tema) { i, t -> Ajustes(i, t) }      // dimensiones ortogonales
peticion.zip(indices) { p, i -> Numerada(p, i) }      // dos mitades del mismo hecho
seleccion.flatMapLatest { repo.observar(it) }         // una gobierna a la otra
merge(desdeRed, desdeUsuario)                         // solo coinciden en el tiempo
