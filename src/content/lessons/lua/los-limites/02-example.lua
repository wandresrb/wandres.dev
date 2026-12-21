-- no existe la alternancia: esto busca el texto literal
print(("gato"):match("gato|perro"))          --> nil

local candidatos = { "^gato", "^perro", "^loro" }
local function primera(s)
  for _, p in ipairs(candidatos) do
    local r = s:match(p)
    if r then return r end
  end
end
print(primera("perro viejo"))                --> perro
