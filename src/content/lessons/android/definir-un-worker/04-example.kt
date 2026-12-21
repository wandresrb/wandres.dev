val datos = workDataOf(
    "uri" to uri.toString(),
    "calidad" to 85,
    "reintentable" to true,
)

// dentro del trabajador
val calidad = inputData.getInt("calidad", 100)
