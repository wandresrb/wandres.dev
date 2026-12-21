local lista = { "uno", "dos", "tres" }          -- parte array: 1, 2, 3
local dicc  = { nombre = "nvim", version = 12 } -- parte hash
local mixta = { "uno", nombre = "nvim" }        -- las dos a la vez

print(lista[1])      --> uno       indice 1, no 0
print(dicc.nombre)   --> nvim      azucar de dicc["nombre"]
print(dicc["ver" .. "sion"])  --> 12   la clave se calcula
