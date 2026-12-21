local function hacer_par()
  local n = 0
  local function leer()  return n end
  local function subir() n = n + 1 end
  return leer, subir
end

local leer, subir = hacer_par()
print(leer())   --> 0
subir(); subir()
print(leer())   --> 2
