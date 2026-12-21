make -n prog          # imprime las recetas sin ejecutarlas
make -d prog | less   # traza completa de por que decide reconstruir
make -p | less        # volca la base de datos entera de reglas y variables
