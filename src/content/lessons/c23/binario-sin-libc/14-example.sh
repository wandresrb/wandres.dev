gcc -std=c23 -ffreestanding -nostdlib -static -no-pie -O2 \
    -o hola inicio.S hola.c
ldd hola                      # not a dynamic executable
readelf -h hola | grep Entry  # la direccion de tu _start
strace ./hola                 # write y exit_group; nada mas
