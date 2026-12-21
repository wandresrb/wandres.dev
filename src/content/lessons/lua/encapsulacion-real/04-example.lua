local function nuevo_buffer()
  local piezas   = {}      -- inaccesible desde fuera, punto
  local longitud = 0

  local self = {}

  function self.anadir(texto)
    piezas[#piezas + 1] = texto
    longitud = longitud + #texto
    return self
  end

  function self.longitud() return longitud end
  function self.volcar()   return table.concat(piezas) end

  return self
end

local b = nuevo_buffer()
b.anadir("hola")
print(b.longitud())   --> 4
