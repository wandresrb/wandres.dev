local function esperar(iniciar)
  local co = assert(coroutine.running(), "esperar solo dentro de una corrutina")
  local respuesta, cedio = nil, false

  iniciar(function(...)
    respuesta = table.pack(...)
    if cedio then
      local ok, err = coroutine.resume(co)
      if not ok then error(err, 0) end
    end
  end)

  if respuesta == nil then
    cedio = true
    coroutine.yield()
  end
  return table.unpack(respuesta, 1, respuesta.n)
end
