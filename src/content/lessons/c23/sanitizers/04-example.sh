gcc -std=c23 -fsanitize=undefined -g prog.c -o prog
# combinado con ASan (compatibles entre sí):
gcc -std=c23 -fsanitize=address,undefined -g prog.c -o prog
