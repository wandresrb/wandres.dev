gcc      -static -std=c23 hola.c -o hola-glibc
musl-gcc -static -std=c23 hola.c -o hola-musl
ls -l hola-glibc hola-musl     # de ~800 KiB a ~20 KiB, segun version
