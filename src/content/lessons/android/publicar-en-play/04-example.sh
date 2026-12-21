# Construir el artefacto de publicacion y localizar el mapa
./gradlew :app:bundleRelease
ls app/build/outputs/bundle/release/app-release.aab
ls app/build/outputs/mapping/release/mapping.txt

# Verificar en local que los paquetes generados son los esperados
bundletool build-apks --bundle=app-release.aab --output=salida.apks
bundletool get-size total --apks=salida.apks
