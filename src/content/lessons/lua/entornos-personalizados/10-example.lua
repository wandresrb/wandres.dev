local declaradas = {}

setmetatable(_G, {
  __newindex = function (t, k, v)
    if not declaradas[k] then
      error("asignacion a global no declarada: " .. tostring(k), 2)
    end
    rawset(t, k, v)
  end,
  __index = function (_, k)
    if not declaradas[k] then
      error("lectura de global no declarada: " .. tostring(k), 2)
    end
    return nil
  end,
})

function declarar (nombre) declaradas[nombre] = true end
