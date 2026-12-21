local setmetatable, ipairs = setmetatable, ipairs   -- lo que el modulo usara
local M = {}
local _ENV = M                      -- a partir de aqui, global significa campo de M

function suma (a, b) return a + b end   -- define M.suma
function doble (n) return suma(n, n) end -- 'suma' se resuelve en M

return M
