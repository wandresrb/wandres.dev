local Cuenta = {}
Cuenta.__index = Cuenta

function Cuenta.nueva(titular, saldo)
  local instancia = setmetatable({}, Cuenta)
  instancia.titular = titular
  instancia.saldo   = saldo or 0
  return instancia
end

function Cuenta:depositar(monto)
  self.saldo = self.saldo + monto
  return self.saldo
end

function Cuenta:describir()
  return string.format("%s: %d", self.titular, self.saldo)
end

local c = Cuenta.nueva("Ada", 500)
c:depositar(120)
print(c:describir())   --> Ada: 620
