val resultados: Flow<List<Item>> = consultas          // Flow<String> del campo
    .debounce(300)                                    // espera al silencio
    .filter { texto -> texto.length >= 2 }
    .distinctUntilChanged()                           // ignora el mismo texto
    .flatMapLatest { texto -> repo.buscar(texto) }    // cancela la busqueda previa
    .catch { error -> emit(emptyList()) }             // el stream sobrevive al fallo
