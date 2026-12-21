app/
  build.gradle.kts
  src/
    main/                      # el conjunto de fuentes por defecto
      AndroidManifest.xml      # componentes, permisos, metadatos
      java/com/ejemplo/app/    # codigo Kotlin, aunque la carpeta se llame java
      res/                     # recursos compilados: layouts, valores, dibujables
      assets/                  # ficheros crudos, servidos tal cual
    debug/                     # solo en la variante de depuracion
    release/
    test/                      # pruebas locales en la JVM
    androidTest/               # pruebas instrumentadas, en dispositivo
  build/
    generated/                 # BuildConfig, R, codigo de KSP: leer, nunca editar
    outputs/                   # apk, aab y mapping de R8
