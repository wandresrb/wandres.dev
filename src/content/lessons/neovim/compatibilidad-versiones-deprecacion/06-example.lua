-- lua/mi-plugin/compat.lua : el unico archivo que sabe de versiones
local M = {}

M.uv = vim.uv or vim.loop
M.islist = vim.islist or vim.tbl_islist

-- Adaptador: una firma estable sobre dos APIs distintas
function M.rango_resaltado(buf, ns, grupo, desde, hasta)
  local api = vim.hl or vim.highlight
  return api.range(buf, ns, grupo, desde, hasta)
end

-- Compuerta: capacidad opcional, degradacion silenciosa
M.tiene_lsp_config = type(vim.lsp.config) == "function"

return M
