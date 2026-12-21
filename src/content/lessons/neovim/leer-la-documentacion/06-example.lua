-- lua/mi/health.lua
local M = {}

function M.check()
  vim.health.start("mi configuracion")
  if vim.fn.executable("rg") == 1 then
    vim.health.ok("ripgrep encontrado")
  else
    vim.health.error("falta ripgrep", { "instálalo con tu gestor de paquetes" })
  end
end

return M
