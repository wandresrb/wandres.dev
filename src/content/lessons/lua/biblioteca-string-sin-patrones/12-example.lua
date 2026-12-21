local function columna(ancho)
  return string.format("%%-%ds", ancho)      -- produce por ejemplo "%-12s"
end

local plantilla = columna(12) .. columna(8) .. "%s"
print(string.format(plantilla, "nombre", "tipo", "valor"))
