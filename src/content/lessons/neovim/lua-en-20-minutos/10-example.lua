local M = {}

local function ayuda()          -- privada del archivo, no escapa
  return "solo visible aqui"
end

function M.publica()            -- expuesta por la tabla M
  return ayuda()
end

return M
