local function tomar(fuente)
  local ok, v = coroutine.resume(fuente)
  if not ok then error(v, 0) end
  return v
end

local function numerar(fuente)
  return coroutine.create(function()
    local n = 0
    while true do
      local linea = tomar(fuente)
      if linea == nil then break end
      n = n + 1
      coroutine.yield(string.format("%5d  %s", n, linea))
    end
  end)
end

local function sin_vacias(fuente)
  return coroutine.create(function()
    while true do
      local linea = tomar(fuente)
      if linea == nil then break end
      if linea:match("%S") then coroutine.yield(linea) end
    end
  end)
end

consumidor(numerar(sin_vacias(productor("registro.txt"))))
