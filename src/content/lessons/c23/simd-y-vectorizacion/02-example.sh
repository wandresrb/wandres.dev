# GCC: informe de bucles vectorizados y de los que no, con el motivo
gcc -std=c23 -O3 -march=native -fopt-info-vec-optimized -fopt-info-vec-missed prog.c

# Clang: el mismo diagnostico por el canal de remarks
clang -std=c23 -O3 -march=native -Rpass=loop-vectorize \
      -Rpass-missed=loop-vectorize -Rpass-analysis=loop-vectorize prog.c
