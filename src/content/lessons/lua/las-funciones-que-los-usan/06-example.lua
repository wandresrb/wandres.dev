-- el idioma para partir por un separador, tolerando campos vacios
-- el separador debe llegar ya escapado si contiene caracteres magicos
local function partir(s, sep)
  local partes = {}
  for campo in (s .. sep):gmatch("(.-)" .. sep) do
    partes[#partes + 1] = campo
  end
  return partes
end
print(#partir("a,b,,c", ","))          --> 4
