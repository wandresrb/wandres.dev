val resultados: Flow<Resultado> = consulta
    .debounce(300)
    .distinctUntilChanged()
    .flatMapLatest { texto -> repositorio.buscar(texto) }
