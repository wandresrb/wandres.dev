val Context.ajustesProto: DataStore<AjustesUsuario> by dataStore(
    fileName = "ajustes.pb",
    serializer = AjustesSerializer,
    corruptionHandler = ReplaceFileCorruptionHandler { AjustesSerializer.defaultValue },
)
