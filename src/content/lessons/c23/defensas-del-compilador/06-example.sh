gcc -std=c23 -O2 \
    -fstack-protector-strong \       # canario: detecta el overflow antes del ret
    -D_FORTIFY_SOURCE=3 \            # comprueba tamanos en memcpy, strcpy, sprintf
    -fstack-clash-protection \       # contra el salto sobre la guard page
    -fPIE -pie \                     # el ejecutable tambien se aleatoriza
    -Wl,-z,relro,-z,now \           # GOT de solo lectura tras el arranque
    -Wl,-z,noexecstack \            # NX: la pila no ejecuta codigo inyectado
    prog.c -o prog
