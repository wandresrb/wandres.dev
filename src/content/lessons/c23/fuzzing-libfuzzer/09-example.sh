# 1. sembrar: entradas validas reales, no ficheros vacios
cp tests/ejemplos/*.cfg corpus/

# 2. minimizar el corpus: conserva solo lo que aporta cobertura
mkdir corpus_min
./fuzz_parser -merge=1 corpus_min/ corpus/

# 3. reducir cada entrada individual manteniendo su cobertura
./fuzz_parser -minimize_crash=1 crash-3f9a1c

# 4. correr el corpus sin fuzzear: regresion determinista en cada commit
./fuzz_parser corpus_min/ -runs=0
