# el mismo fichero ante dos jueces distintos
gcc   -std=c23 -Wall -Wextra -fanalyzer prog.c -o prog_gcc
clang -std=c23 -Wall -Wextra -Wthread-safety prog.c -o prog_clang

# salida estructurada para consumir en CI
gcc -std=c23 -Wall -Wextra -fdiagnostics-format=json -c prog.c 2> avisos.json
