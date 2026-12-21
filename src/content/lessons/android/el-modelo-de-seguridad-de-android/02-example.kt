// El directorio privado es la frontera del sandbox.
val interno = context.filesDir            // aislado por UID, se borra al desinstalar
val cache = context.cacheDir              // aislado, el sistema puede vaciarlo
val externo = context.getExternalFilesDir(null)  // propio, pero no es sandbox real

// El modo privado es el unico defendible: MODE_WORLD_READABLE lanza excepcion
// desde la API 24 precisamente porque perforaba el aislamiento.
context.openFileOutput("sesion.bin", Context.MODE_PRIVATE).use { salida ->
    salida.write(datos)
}
