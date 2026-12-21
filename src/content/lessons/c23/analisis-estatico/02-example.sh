# GCC: analisis sensible al camino, integrado en el propio compilador
gcc -std=c23 -O2 -Wall -Wextra -fanalyzer prog.c -o prog

# clang-tidy: cientos de checks, sobre la base de compilacion real
clang-tidy -p build/ src/*.c

# el analizador de Clang, por debajo de la interfaz de scan-build
scan-build --status-bugs -o informes/ make

# cppcheck: independiente del compilador, con analisis interprocedural propio
cppcheck --enable=all --std=c23 --inconclusive --project=build/compile_commands.json
