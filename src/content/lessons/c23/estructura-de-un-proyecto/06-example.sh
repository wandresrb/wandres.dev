# Objetivo interno: ve lo publico y lo privado
gcc -std=c23 -Iinclude -Isrc -c src/buffer.c -o build/buffer.o

# Consumidor externo: solo ve lo publico. La cabecera interna no existe para el
gcc -std=c23 -Iinclude examples/demo.c build/libdios.a -o build/demo
