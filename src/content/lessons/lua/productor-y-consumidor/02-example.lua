local function productor(ruta)
  return coroutine.create(function()
    for linea in io.lines(ruta) do
      coroutine.yield(linea)
    end
  end)
end

local function consumidor(prod)
  while true do
    local ok, linea = coroutine.resume(prod)
    if not ok then error(linea, 0) end
    if linea == nil then break end
    io.write(linea, "\n")
  end
end
