# Medir la tasa de aciertos de la cache de tareas en local
./gradlew clean assembleDebug --build-cache --scan

# Ver el grafo de dependencias entre modulos y su profundidad
./gradlew :app:dependencies --configuration debugRuntimeClasspath

# Comprobar si la cache de configuracion se esta invalidando y por que
./gradlew assembleDebug --configuration-cache --configuration-cache-problems=warn
