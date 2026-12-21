local function manejador(err)
  local info = debug.getinfo(2, "Sl")     -- marco donde ocurrio el error
  return {
    mensaje = err,
    fuente  = info and info.short_src,
    linea   = info and info.currentline,
    rastro  = debug.traceback("", 2),
  }
end

local ok, detalle = xpcall(procesar, manejador, entrada)
