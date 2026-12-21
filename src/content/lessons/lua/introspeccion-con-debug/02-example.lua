local function auditar(accion)
  local yo    = debug.getinfo(1, "n")
  local quien = debug.getinfo(2, "Sl")
  if not quien then return end
  print(string.format("%s ejecutada desde %s linea %d",
    accion, quien.short_src, quien.currentline))
end

local function pagar() auditar("pago") end
pagar()   --> pago ejecutada desde @cuentas.lua linea 12
