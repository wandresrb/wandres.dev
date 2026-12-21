gcc -std=c23 -O2 \
    -fstack-protector-strong \       # canarios: detecta overflow del stack
    -D_FORTIFY_SOURCE=3 \            # comprobaciones extra en funciones de C
    -fstack-clash-protection \       # contra ataques de colisión de pila
    -fPIE -pie \                     # ejecutable independiente de posición (ASLR)
    -Wl,-z,relro,-z,now \            # GOT de solo lectura (contra GOT overwrite)
    -Wl,-z,noexecstack \             # pila no ejecutable
    prog.c -o prog
