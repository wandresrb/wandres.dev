# TSan exige codigo independiente de posicion y no se combina con ASan
clang -std=c23 -O2 -g -fsanitize=thread -fPIE -pie carreras.c -o carreras
TSAN_OPTIONS=halt_on_error=1:second_deadlock_stack=1 ./carreras
