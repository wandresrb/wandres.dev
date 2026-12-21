local partes = {}
for i = 1, 1000 do
  partes[#partes + 1] = "linea " .. i    -- barato: mil cadenas cortas
end
local doc = table.concat(partes, "\n")   -- una sola union al final
