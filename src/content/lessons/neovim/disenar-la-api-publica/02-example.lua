-- lua/mi-plugin/init.lua : la unica puerta de entrada
local M = {}

---@param opts table|nil
---@return nil
function M.setup(opts)
  require("mi-plugin.config").aplicar(opts or {})
end

---@return boolean activo
function M.toggle()
  return require("mi-plugin.core").toggle()
end

return M
