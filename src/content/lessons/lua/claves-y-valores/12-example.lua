local t = { a = 1, b = 2 }
t.a = nil                 -- no guarda nil: borra la clave "a"
print(t.a)                --> nil   (indistinguible de una clave que nunca existio)
