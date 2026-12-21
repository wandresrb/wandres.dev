# Compilar con reglas de 2.2 aunque el compilador sea mas nuevo,
# y prohibir el uso de API de la biblioteca posterior a 2.2.
kotlinc -language-version 2.2 -api-version 2.2 src/ -d build/classes
