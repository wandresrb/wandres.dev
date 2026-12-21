local Cuenta = {}

-- Forma azucarada
function Cuenta:depositar(monto)
  self.saldo = self.saldo + monto
  return self.saldo
end

-- Exactamente el mismo código tras desazucarar
function Cuenta.depositar(self, monto)
  self.saldo = self.saldo + monto
  return self.saldo
end
