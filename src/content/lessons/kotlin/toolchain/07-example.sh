# 1. compilar a clases sueltas
kotlinc hola.kt -d clases/

# ejecutar necesita la biblioteca estándar en el classpath
kotlin -classpath clases/ HolaKt mundo

# 2. o empaquetar todo en un jar autocontenido
kotlinc hola.kt -include-runtime -d hola.jar
java -jar hola.jar mundo
