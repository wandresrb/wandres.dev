# Inventario honesto: cuanto cuesta cada tarea del camino critico
./gradlew --no-daemon --profile assembleDebug testDebugUnitTest
# El informe queda en build/reports/profile y ordena las tareas por duracion

# Ejecutar solo lo afectado por el cambio en proyectos multimodulo
./gradlew --no-daemon testDebugUnitTest --parallel --configuration-cache
