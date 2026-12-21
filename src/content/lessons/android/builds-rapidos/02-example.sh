# Reparto por fases, por proyecto y por tarea, en un informe local
./gradlew :app:assembleDebug --profile

# El informe completo, publicado y navegable: la herramienta seria
./gradlew :app:assembleDebug --scan

# Compara dos ejecuciones seguidas sin cambios: la segunda deberia ser casi vacia
./gradlew :app:assembleDebug && ./gradlew :app:assembleDebug --scan
