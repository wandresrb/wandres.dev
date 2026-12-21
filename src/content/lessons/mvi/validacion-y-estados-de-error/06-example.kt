fun aplicarCupon() = intent {
    reduce { state.copy(fase = Fase.Cargando) }
    val resultado = runCatching { repo.canjear(state.cupon) }
    val siguiente = resultado.fold(
        onSuccess = { Resultado.Ok(it) },
        onFailure = { Resultado.Error(mapearMotivo(it)) },
    )
    reduce { reducir(state, CarritoIntent.CuponRespondido(siguiente)) }
}
