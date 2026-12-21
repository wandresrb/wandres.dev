# Un solo algoritmo, tres modos y salida de longitud a peticion
b3sum fichero.bin                       # 32 bytes por defecto
b3sum --length 64 fichero.bin           # salida extendida sin cambiar de funcion
b3sum --derive-key "miapp 2026-08-05 clave de cifrado" < material.bin
