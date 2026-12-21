local t0 = os.clock()
local suma = 0
for v in valores(arbol) do suma = suma + v end
local con_generador = os.clock() - t0

local lista = {}
local function llenar(n)
  if n == nil then return end
  llenar(n.izq) ; lista[#lista + 1] = n.valor ; llenar(n.der)
end
t0 = os.clock()
llenar(arbol)
for i = 1, #lista do suma = suma + lista[i] end
local con_tabla = os.clock() - t0
