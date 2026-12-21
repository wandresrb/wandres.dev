local t = {}
t[1]   = "uno"
print(t[1.0])   --> uno      (1.0 se normaliza a 1)

t[2.5] = "dos y medio"
print(t[2.5])   --> dos y medio   (no es entero: sigue siendo flotante)
