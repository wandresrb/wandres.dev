local t = {}
t[2] = "a"
t[2.0] = "b"          -- misma clave, sobrescribe
print(t[2])           --> b

t[0/0] = 1            -- error: table index is NaN
t[nil] = 1            -- error: table index is nil
t[2.5] = "c"          -- valido: clave flotante, va a la parte hash
