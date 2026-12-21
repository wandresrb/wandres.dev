local function contador()
  local n = 0
  return function() n = n + 1; return n end
end

local c = contador()
c(); c()                                 -- n vale 2
local copia = load(string.dump(c), "=copia", "b")
print(copia())                           -- error, no devuelve 3
