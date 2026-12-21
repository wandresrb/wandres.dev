# GCC: qué bucles vectorizó y cuáles no, con el motivo
gcc -O3 -march=native -fopt-info-vec-missed prog.c -o prog

# Clang: informe equivalente
clang -O3 -march=native -Rpass-missed=loop-vectorize prog.c -o prog
