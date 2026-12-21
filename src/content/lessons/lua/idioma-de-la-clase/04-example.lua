function Cuenta:nueva(titular, saldo)
  local instancia = setmetatable({}, self)   -- self es la clase, no la instancia
  instancia.titular = titular
  instancia.saldo   = saldo or 0
  return instancia
end
