-- lua/mi-plugin/config.lua
local M = {}

M.defaults = {
  enabled = true,
  ventana = { border = "rounded", ancho = 60 },
  ignorar = { "gitcommit", "help" },
}

M.opts = vim.deepcopy(M.defaults)

function M.aplicar(opts)
  local nueva = vim.tbl_deep_extend("force", M.defaults, opts)
  vim.validate("enabled", nueva.enabled, "boolean")
  vim.validate("ventana.ancho", nueva.ventana.ancho, "number")
  M.opts = nueva
  return M.opts
end

return M
