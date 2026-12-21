# 1. avisos: coste cero, cazan lo trivial y lo estatico
gcc -std=c23 -Wall -Wextra -Wpedantic -Wshadow -Wconversion \
    -Wstrict-aliasing=2 -Wnull-dereference -Warray-bounds=2 -c prog.c

# 2. sanitizers: la red principal, en toda la bateria de pruebas
gcc -std=c23 -O1 -g -fsanitize=address,undefined \
    -fno-sanitize-recover=all -fno-omit-frame-pointer prog.c -o prog

# 3. analisis estatico: razona sobre caminos que las pruebas no recorren
clang --analyze prog.c
gcc -fanalyzer -c prog.c

# 4. fuzzing: genera las entradas que nadie escribio a mano
clang -std=c23 -g -fsanitize=fuzzer,address,undefined objetivo.c -o objetivo
