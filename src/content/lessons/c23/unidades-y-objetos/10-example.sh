objdump -d modulo.o      # desensambla las secciones ejecutables
objdump -t modulo.o      # tabla de símbolos, más detallada que nm
objdump -r modulo.o      # relocalizaciones pendientes
objdump -h modulo.o      # cabeceras de sección
objdump -s -j .rodata modulo.o   # volcado en bruto de una sección
