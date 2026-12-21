gcc -std=c23 -c cadena.c vector.c hash.c
ar rcs libutil.a cadena.o vector.o hash.o

ar t libutil.a           # lista los miembros
nm -s libutil.a          # imprime el indice: simbolo y miembro que lo define
