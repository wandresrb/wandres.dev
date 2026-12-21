// Alternativa en el cliente, util cuando la politica debe convivir
// con multiples entornos o variantes de compilacion.
val fijador = CertificatePinner.Builder()
    .add("api.ejemplo.com", "sha256/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=")
    .add("api.ejemplo.com", "sha256/BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB=")
    .build()

val cliente = OkHttpClient.Builder()
    .certificatePinner(fijador)
    .connectTimeout(15, TimeUnit.SECONDS)
    .build()
