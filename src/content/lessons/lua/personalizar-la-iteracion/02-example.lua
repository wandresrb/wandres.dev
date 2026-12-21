local datos = { alfa = 1, beta = 2, gamma = 3 }

local vista = setmetatable({}, {
  __index = datos,
  __pairs = function()
    local claves = {}
    for k in next, datos do claves[#claves + 1] = k end
    table.sort(claves)
    local i = 0
    return function()
      i = i + 1
      local k = claves[i]
      if k ~= nil then return k, datos[k] end
    end
  end,
})

for k, v in pairs(vista) do print(k, v) end   -- alfa, beta, gamma, siempre
