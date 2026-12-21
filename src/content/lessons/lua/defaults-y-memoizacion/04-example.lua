local function autotabla()
  return setmetatable({}, {
    __index = function(t, k)
      local sub = autotabla()
      rawset(t, k, sub)      -- se materializa: la próxima lectura ya no pasa por aquí
      return sub
    end,
  })
end

local arbol = autotabla()
arbol.servidores.europa.madrid = "10.0.0.1"   -- ningún nivel existía
print(arbol.servidores.europa.madrid)          --> 10.0.0.1
