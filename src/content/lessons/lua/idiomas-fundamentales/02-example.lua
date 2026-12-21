local function conjunto(lista)
  local s = {}
  for _, v in ipairs(lista) do s[v] = true end
  return s
end

local reservadas = conjunto{ "if", "then", "else", "end", "local" }

if reservadas["local"] then print("es palabra reservada") end
reservadas["goto"] = true    -- anadir
reservadas["if"] = nil       -- quitar: borrar la clave es quitar del conjunto
