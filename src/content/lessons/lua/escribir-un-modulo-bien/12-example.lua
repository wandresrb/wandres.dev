-- contador.lua
local M = { n = 0 }

function M.incr()
  M.n = M.n + 1
end

return M
