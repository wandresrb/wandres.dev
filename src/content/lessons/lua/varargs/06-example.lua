local function malo(...)
  local t = { ... }
  return #t                     -- INDEFINIDO si hay nil intermedios
end
print(malo("a", nil, "c"))      --> puede dar 3, puede dar 1

local function bueno(...)
  return select("#", ...)       -- SIEMPRE exacto, cuenta los nil
end
print(bueno("a", nil, "c"))     --> 3

local function tambienBueno(...)
  return table.pack(...).n      -- pack registra el conteo real
end

-- Y por eso unpack debe recibir el limite superior explicito
local t = table.pack("a", nil, "c")
print(table.unpack(t))          -- puede parar en el agujero
print(table.unpack(t, 1, t.n))  --> a  nil  c   correcto siempre
