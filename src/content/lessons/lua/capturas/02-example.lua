local linea = "usuario = ada, edad = 36"

print(linea:match("%a+ = %a+"))              --> usuario = ada   (sin capturas)
print(linea:match("(%a+) = (%a+)"))          --> usuario   ada
print(linea:match("edad = (%d+)"))           --> 36
print(("clave: valor"):match("^(%w+):%s*(.+)$"))  --> clave   valor
