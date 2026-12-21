local t = {}
t[1] = "entero"
t["1"] = "cadena"
print(t[1], t["1"])    --> entero   cadena    (dos claves diferentes)
print(t[1.0])          --> entero   (aqui si: el flotante exacto se normaliza)
