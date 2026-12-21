gcc -std=c23 -c prog.c -o prog.o
file prog.o          # ELF 64-bit LSB relocatable
readelf -h prog.o    # cabecera ELF: tipo REL, sin punto de entrada
objdump -d prog.o    # desensamblado de las secciones de código
