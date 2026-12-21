local M = {}
local listas, dormidas = {}, {}
local reloj = os.clock

local function encolar(co, ...)
  listas[#listas + 1] = { co = co, args = table.pack(...) }
end

function M.generar(f, ...)
  local co = coroutine.create(f)
  encolar(co, ...)
  return co
end

function M.ceder()  coroutine.yield("ceder")     end
function M.dormir(s) coroutine.yield("dormir", s) end
