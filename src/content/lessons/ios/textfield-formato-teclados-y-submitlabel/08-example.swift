TextField("Buscar", text: $consulta)
    .submitLabel(.search)
    .onSubmit { ejecutarBusqueda() }
