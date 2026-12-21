local function copiaSuperficial(t)
  local r = {}
  for k, v in pairs(t) do r[k] = v end
  return r
end

local orig = { nombre = "ada", tags = { "a", "b" } }
local copia = copiaSuperficial(orig)
copia.nombre = "grace"          -- solo afecta a la copia
copia.tags[1] = "z"             -- afecta a las dos: tags se comparte
print(orig.tags[1])             --> z
