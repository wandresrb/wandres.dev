gcc -std=c23 -O1 -g -fno-omit-frame-pointer -fsanitize=address prog.c -o prog

# el comportamiento se ajusta en tiempo de ejecucion, sin recompilar
ASAN_OPTIONS=detect_leaks=1:detect_stack_use_after_return=1:strict_string_checks=1:halt_on_error=1 ./prog
