local ajena = require("biblioteca_ajena")

local M = {}

local function normalizar(err)
  if type(err) == "table" then return err end
  return { clase = "ajena", mensaje = tostring(err) }
end

function M.consultar(clave)
  local ok, res = pcall(ajena.query, clave)
  if not ok then return nil, normalizar(res) end
  if res == nil then return nil, { clase = "ajena", mensaje = "sin resultado" } end
  return res
end

return M
