nm modulo.o | grep ' C '            # simbolos comunes: no deberia haber ninguno
gcc -std=c23 -fcommon -c modulo.c   # solo para compilar codigo antiguo
