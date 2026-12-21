-- Instrumentacion directa: cuanto cuesta cargar una lista de modulos
local objetivos = { "lspconfig", "cmp", "telescope", "nvim-treesitter" }
local total = 0
for _, nombre in ipairs(objetivos) do
  package.loaded[nombre] = nil
  local t0 = vim.uv.hrtime()
  pcall(require, nombre)
  local ms = (vim.uv.hrtime() - t0) / 1e6
  total = total + ms
  print(("%-18s %7.3f ms"):format(nombre, ms))
end
print(("%-18s %7.3f ms"):format("TOTAL", total))
