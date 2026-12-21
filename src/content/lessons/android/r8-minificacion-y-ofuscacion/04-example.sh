# Comprobar el tamaño y el contenido del artefacto final
./gradlew :app:assembleRelease
./gradlew :app:analyzeReleaseBundle

# Localizar el mapa de nombres para poder revertir las trazas
ls app/build/outputs/mapping/release/

# Revertir una traza ofuscada usando el mapa de esa version exacta
retrace app/build/outputs/mapping/release/mapping.txt traza_ofuscada.txt
