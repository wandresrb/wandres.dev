# la matriz mínima, cuatro combinaciones
for cc in gcc clang; do
  for opt in -O0 -O2; do
    "$cc" -std=c23 -Wall -Wextra -Werror "$opt" -g prog.c -o "prog_${cc}${opt}" || echo "FALLO $cc $opt"
  done
done
