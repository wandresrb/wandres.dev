local function crear_par()
  local n = 0
  local function incrementar() n = n + 1 end
  local function leer() return n end
  return incrementar, leer         -- comparten el MISMO n
end
local inc, leer = crear_par()
inc(); inc()
print(leer())                      --> 2
