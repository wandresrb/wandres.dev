val tema: Flow<String> = context.ajustesProto.data
    .catch { e -> if (e is IOException) emit(AjustesSerializer.defaultValue) else throw e }
    .map { it.tema }
    .distinctUntilChanged()
