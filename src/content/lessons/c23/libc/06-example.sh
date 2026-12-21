# compilar contra musl (si está instalado) para un binario estático autocontenido
musl-gcc -static -std=c23 prog.c -o prog
ldd prog     # "not a dynamic executable": no depende de nada
