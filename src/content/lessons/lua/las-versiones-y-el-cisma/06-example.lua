-- en 5.2 esto imprime 5, un flotante
-- en 5.3 y posteriores imprime 5.0 con division normal, y 5 con division entera
print(10 / 2)
print(10 // 2)
print(math.type(10 / 2), math.type(10 // 2))   -- float   integer
