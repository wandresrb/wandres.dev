val r = canal.receiveCatching()
when {
    r.isSuccess -> procesar(r.getOrThrow())
    r.isClosed  -> finalizar(r.exceptionOrNull())   // null si cerró sin causa
}
