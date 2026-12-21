local metadatos = setmetatable({}, { __mode = "k" })

local function anotar(objeto, info)
  metadatos[objeto] = info      -- no prolonga la vida de objeto
end
