# Fuerza recoleccion y vuelca el monton del proceso indicado.
adb shell am dumpheap com.ejemplo.app /data/local/tmp/volcado.hprof
adb pull /data/local/tmp/volcado.hprof .
