gcc -std=c23 -c modulo.c -o modulo.o
nm modulo.o          # mayuscula = global, minuscula = local
# T api_publica      -> texto global: linkage externo
# t ayudante         -> texto local:  linkage interno
# B publico          -> bss global
# b estado           -> bss local
# U memcpy           -> indefinido: lo resuelve otro objeto
