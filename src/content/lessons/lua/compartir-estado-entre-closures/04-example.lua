-- Contador: un unico closure que muta su upvalue
local function contador(inicio, paso)
  local n = inicio - paso
  return function()
    n = n + paso
    return n
  end
end

-- Generador perezoso: el estado del recorrido vive en upvalues
local function rango(desde, hasta)
  local i = desde - 1
  return function()
    if i < hasta then
      i = i + 1
      return i
    end
  end
end

for v in rango(1, 3) do print(v) end   --> 1, 2, 3
