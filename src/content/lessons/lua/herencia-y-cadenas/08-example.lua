local function crear_buscador(padres)
  return function(t, clave)
    for i = 1, #padres do
      local v = padres[i][clave]
      if v ~= nil then
        rawset(t, clave, v)   -- memoriza el hallazgo en el propio objeto
        return v
      end
    end
    return nil
  end
end

local function clase(...)
  local c = {}
  c.__index = c
  setmetatable(c, { __index = crear_buscador({ ... }) })
  return c
end

local Nadador = {} ; Nadador.__index = Nadador
function Nadador:nadar() return self.nombre .. " nada" end

local PerroDeAgua = clase(Perro, Nadador)
