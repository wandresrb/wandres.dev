local t = { a = 1 }
t.a = nil
print(next(t))          --> nil   la tabla esta vacia, no tiene una clave con nil
