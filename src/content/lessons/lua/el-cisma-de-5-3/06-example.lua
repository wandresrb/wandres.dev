local t = {}
t[1] = "uno"
print(t[1.0])                      --> uno         misma clave
print(math.type(next(t)))          --> integer     se guardo normalizada

t[1.5] = "medio"                   -- esta si permanece flotante
