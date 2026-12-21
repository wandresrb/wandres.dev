suspend fun elMasRapido(a: Deferred<Respuesta>, b: Deferred<Respuesta>): Respuesta =
    select {
        a.onAwait { it }
        b.onAwait { it }
    }   // el perdedor sigue vivo: cancélalo o lo estarás pagando
