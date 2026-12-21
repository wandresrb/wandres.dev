local function literal(v, id)
  if type(v) == "table" then return id[v] end
  return string.format("%q", v)
end

local function serializar_grafo(raiz)
  local id, orden, decl, asig = {}, {}, {}, {}

  local function registrar(t)
    if id[t] then return end
    id[t] = "_" .. (#orden + 1)
    orden[#orden + 1] = t
    decl[#decl + 1] = "local " .. id[t] .. " = {}\n"
    for k, v in pairs(t) do
      if type(k) == "table" then registrar(k) end
      if type(v) == "table" then registrar(v) end
    end
  end

  registrar(raiz)
  for _, t in ipairs(orden) do             -- orden estable, no pairs(id)
    for k, v in pairs(t) do
      asig[#asig + 1] = string.format("%s[%s] = %s\n",
        id[t], literal(k, id), literal(v, id))
    end
  end
  return table.concat(decl) .. table.concat(asig) .. "return " .. id[raiz]
end
