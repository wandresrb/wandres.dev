size ./prog                # resumen: text, data, bss y total
readelf -S ./prog          # cada seccion con tipo, direccion, tamano y banderas
objdump -s -j .rodata ./prog   # volcado hexadecimal de las constantes
