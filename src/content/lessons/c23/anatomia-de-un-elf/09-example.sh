readelf -h ./prog                # cabecera
readelf -S -W ./prog             # secciones, sin truncar los nombres
readelf -l ./prog                # segmentos y su mapeo a secciones
readelf -d ./prog                # seccion dinamica: NEEDED, RUNPATH, RELRO
objdump -d --no-show-raw-insn ./prog | less
nm -C ./prog | head              # simbolos, con nombres desmangled si los hay
