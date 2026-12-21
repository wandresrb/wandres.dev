print(math.tointeger(3.0))       --> 3        exacto o falla
print(math.tointeger(3.5))       --> nil      no hay representacion entera
print(math.floor(3.7))           --> 3        redondea hacia abajo
print(math.ceil(3.2))           --> 4        redondea hacia arriba
print(3.7 // 1)                  --> 3.0      redondea pero sigue flotante
