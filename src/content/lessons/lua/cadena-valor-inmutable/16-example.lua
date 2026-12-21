local partes, salida = {}, {}
for i = 1, 1000000 do
  partes[#partes + 1] = tostring(i)
  if #partes == 4096 then                  -- vaciado periódico
    salida[#salida + 1] = table.concat(partes, ",")
    partes = {}
  end
end
salida[#salida + 1] = table.concat(partes, ",")
local texto = table.concat(salida, ",")
