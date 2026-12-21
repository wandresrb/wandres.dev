local function cuenta(saldo_inicial)
  local saldo = saldo_inicial          -- no vive en ninguna tabla

  local self = {}

  function self.ingresar(cantidad)
    assert(cantidad > 0, "cantidad invalida")
    saldo = saldo + cantidad
    return saldo
  end

  function self.consultar()
    return saldo
  end

  return self
end

local c = cuenta(100)
c.ingresar(50)
print(c.consultar())   --> 150
print(c.saldo)         --> nil, no hay ningun campo saldo
