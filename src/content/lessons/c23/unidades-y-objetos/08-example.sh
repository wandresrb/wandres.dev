nm -g --defined-only *.o | grep procesar   # ¿alguien define este símbolo?
nm -u main.o                               # ¿qué necesita main de fuera?
