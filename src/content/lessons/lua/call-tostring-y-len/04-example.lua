local Lista = {}
Lista.__index = Lista

function Lista.nueva(...)
  return setmetatable({ n = select("#", ...), ... }, Lista)
end

function Lista:agregar(v)
  self.n = self.n + 1
  self[self.n] = v                     -- v puede ser nil sin romper el recuento
end

function Lista.__len(self)
  return self.n                        -- O de uno, y sin frontera ambigua
end

function Lista.__tostring(self)
  local partes = {}
  for i = 1, self.n do partes[i] = tostring(self[i]) end
  return "Lista[" .. table.concat(partes, ", ") .. "]"
end

local l = Lista.nueva(10, nil, 30)
l:agregar(nil)
print(l)          -- Lista[10, nil, 30, nil]
print(#l)         -- 4
print(rawlen(l))  -- 3 o 1: la frontera cruda, impredecible con agujeros
