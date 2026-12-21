print(math.tointeger(7.0))        --> 7        exacto
print(math.tointeger(7.9))        --> nil      no hay representacion entera
print(math.tointeger("7"))        --> nil      no acepta cadenas en 5.4
print(math.tointeger(2^63))       --> nil      fuera de rango entero

print(math.floor(7.9))            --> 7        redondea hacia abajo
print(math.floor(-7.1))           --> -8       hacia menos infinito
print(math.type(math.floor(2^70)))--> float    no cabe, devuelve flotante
print(7.9 // 1)                   --> 7.0      redondea y conserva flotante
