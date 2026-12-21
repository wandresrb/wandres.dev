local function cuerpo_seguro(f)
  local manejador = function(e) return debug.traceback(tostring(e), 2) end
  return function(...) return xpcall(f, manejador, ...) end
end

local co = coroutine.create(cuerpo_seguro(function()
  local function hondo() error("fallo aqui") end
  hondo()
end))

local ok, interno_ok, traza = coroutine.resume(co)
print(interno_ok, traza)   -- traza completa del interior de la corrutina
