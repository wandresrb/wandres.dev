-- Con hilos reales esto exigiria un cerrojo. Con corrutinas es correcto tal cual.
local saldo = { cantidad = 100, movimientos = 0 }

local function transferir(n)
  saldo.cantidad = saldo.cantidad - n     -- nadie puede colarse
  saldo.movimientos = saldo.movimientos + 1
end
