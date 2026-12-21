local function envolver(f)
  return function(...)
    local p = table.pack(...)
    -- aqui se podria registrar, validar o transformar p
    return f(table.unpack(p, 1, p.n))   -- rango explicito: conserva los ausentes
  end
end
