# el analizador integrado en GCC
gcc -std=c23 -fanalyzer -Wall prog.c

# clang-tidy: cientos de checks (bugs, estilo, modernización)
clang-tidy prog.c -- -std=c23

# cppcheck: analizador dedicado, fácil de integrar
cppcheck --enable=all prog.c
