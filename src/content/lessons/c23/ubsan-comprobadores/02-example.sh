# el grupo por defecto, abortando al primer hallazgo
gcc -std=c23 -O1 -g -fsanitize=undefined -fno-sanitize-recover=all prog.c -o prog

# clang, ampliado con lo que el grupo deja fuera a proposito
clang -std=c23 -O1 -g \
  -fsanitize=undefined,unsigned-integer-overflow,implicit-conversion,local-bounds \
  -fno-sanitize-recover=all prog.c -o prog
