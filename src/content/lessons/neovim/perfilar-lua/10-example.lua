-- Atribuir el coste de carga a cada modulo, sin tocar ningun plugin
local original = require
local costes = {}
_G.require = function(nombre)
  if package.loaded[nombre] then return original(nombre) end
  local t0 = vim.uv.hrtime()
  local ok, mod = pcall(original, nombre)
  costes[nombre] = (vim.uv.hrtime() - t0) / 1e6
  if not ok then error(mod, 2) end
  return mod
end

vim.api.nvim_create_user_command("Costes", function()
  local lista = {}
  for k, v in pairs(costes) do lista[#lista + 1] = { k, v } end
  table.sort(lista, function(a, b) return a[2] > b[2] end)
  for i = 1, math.min(#lista, 20) do
    print(("%7.3f ms  %s"):format(lista[i][2], lista[i][1]))
  end
end, {})
