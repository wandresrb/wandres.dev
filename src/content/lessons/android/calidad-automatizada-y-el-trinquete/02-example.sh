# El analizador de la plataforma sobre la variante que importa
./gradlew lintDebug

# Analisis estatico con resolucion de tipos: mas lento y mucho mas util
./gradlew detektMain

# Regenerar la linea base cuando se adopta una regla nueva
./gradlew lintDebug -Dlint.baselines.continue=true
./gradlew detektBaseline
