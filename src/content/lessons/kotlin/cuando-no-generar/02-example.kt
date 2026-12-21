// Medida honesta: tocar una sola clase y cronometrar
// ./gradlew :app:compileKotlin --profile
// repetir con la linea del procesador comentada
dependencies {
    ksp("com.ejemplo:procesador:1.0")
}
