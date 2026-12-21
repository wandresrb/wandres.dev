-- Serializar el subconjunto que tu programa realmente usa: veinte lineas
local function volcar(v, sangria)
  sangria = sangria or ""
  if type(v) ~= "table" then return string.format("%q", v) end
  local partes = { "{\n" }
  for k, x in pairs(v) do
    partes[#partes + 1] = string.format("%s  [%q] = %s,\n",
      sangria, k, volcar(x, sangria .. "  "))
  end
  partes[#partes + 1] = sangria .. "}"
  return table.concat(partes)
end

local texto = "return " .. volcar({ nombre = "ada", puntos = 42 })
local datos = assert(load(texto))()
print(datos.nombre, datos.puntos)   --> ada  42
