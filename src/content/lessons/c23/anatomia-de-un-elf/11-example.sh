readelf -hd ./prog                       # tipo, entrada, dependencias y banderas
readelf -lSW ./prog | less               # el mapa completo: segmentos y secciones
readelf -n ./prog                        # notas: identificador de construccion y ABI minima
objcopy --only-keep-debug ./prog prog.debug   # separar los simbolos de depuracion
