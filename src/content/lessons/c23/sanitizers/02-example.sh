gcc -std=c23 -fsanitize=address -g prog.c -o prog
./prog
# ante un error, imprime: tipo exacto, la línea del acceso ilegal,
# dónde se reservó y dónde se liberó esa memoria. Un mapa completo del bug.
