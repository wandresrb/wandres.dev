val conMarcas = numeros.transform { n ->
    emit(Evento.Antes(n))
    emit(Evento.Valor(n * 2))
    if (n % 10 == 0) emit(Evento.Hito(n))
}
