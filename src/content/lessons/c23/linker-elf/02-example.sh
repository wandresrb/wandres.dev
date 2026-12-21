readelf -h prog      # cabecera ELF
readelf -S prog      # secciones (.text, .data, .bss…)
readelf -l prog      # segmentos de carga
objdump -d prog      # desensamblar el código
size prog            # tamaño de text/data/bss
