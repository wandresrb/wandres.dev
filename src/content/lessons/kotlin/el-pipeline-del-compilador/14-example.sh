# Fijar la version del lenguaje y de la API afecta al frontend;
# el destino de la JVM afecta a lo que el backend puede emitir.
kotlinc -language-version 2.2 -api-version 2.2 -jvm-target 21 src/
