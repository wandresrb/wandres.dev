ar t libmia.a               # que objetos contiene
ar x libmia.a mod.o         # extraer uno cualquiera y tratarlo como .o normal
nm -s libmia.a | head -30   # el indice: que simbolo aporta cada miembro
ranlib libmia.a             # regenerar el indice si quedo obsoleto
