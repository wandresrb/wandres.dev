// etapa uno
return Result.success(workDataOf("rutaComprimida" to destino.path))

// etapa dos
val ruta = inputData.getString("rutaComprimida") ?: return Result.failure()
