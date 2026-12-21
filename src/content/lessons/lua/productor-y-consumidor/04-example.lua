local function consumidor_pasivo()
  return coroutine.create(function(linea)
    while linea ~= nil do
      io.write(linea, "\n")
      linea = coroutine.yield()
    end
  end)
end

local function productor_activo(ruta, cons)
  for linea in io.lines(ruta) do
    local ok, err = coroutine.resume(cons, linea)
    if not ok then error(err, 0) end
  end
  coroutine.resume(cons, nil)
end
