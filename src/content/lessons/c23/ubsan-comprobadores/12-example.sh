# 1. informar y seguir: ves TODOS los problemas de una pasada
UBSAN_OPTIONS=print_stacktrace=1 ./prog

# 2. abortar al primero: lo que quieres en CI, para que el fallo sea rojo
gcc -fsanitize=undefined -fno-sanitize-recover=all prog.c -o prog

# 3. trap: emite una instruccion ilegal, sin biblioteca de runtime ni mensaje
gcc -fsanitize=undefined -fsanitize-trap=undefined prog.c -o prog
