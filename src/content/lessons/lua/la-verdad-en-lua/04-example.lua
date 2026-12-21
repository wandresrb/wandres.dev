local t = {}
if not t then print("nunca se imprime") end   -- t es una tabla, luego verdadera

print(#t == 0)          --> true, valido solo si t es una secuencia sin agujeros
print(next(t) == nil)   --> true, valido siempre, tambien para claves de texto
