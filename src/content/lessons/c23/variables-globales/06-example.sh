gcc -std=c23 -c config.c -o config.o
size config.o           # texto, datos inicializados y bss
nm -S --size-sort config.o | tail   # los objetos globales mas grandes
