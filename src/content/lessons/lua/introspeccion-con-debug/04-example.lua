local muestras, total = {}, 0

local function muestrear()
  local info = debug.getinfo(2, "Sl")
  if not info then return end
  local clave = info.short_src .. ":" .. info.currentline
  muestras[clave] = (muestras[clave] or 0) + 1
  total = total + 1
end

debug.sethook(muestrear, "", 100000)   -- mascara vacia, solo cuenta
trabajo_pesado()
debug.sethook()                        -- sin argumentos, desinstala

local orden = {}
for k, v in pairs(muestras) do orden[#orden + 1] = { k, v } end
table.sort(orden, function(a, b) return a[2] > b[2] end)
for i = 1, math.min(10, #orden) do
  print(string.format("%6.2f%%  %s", 100 * orden[i][2] / total, orden[i][1]))
end
