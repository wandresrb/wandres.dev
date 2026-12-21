local function lector_de_lineas(cuando_haya_linea)
  local pendiente = ''
  return function(err, chunk)
    if err then return end
    if chunk == nil then
      if pendiente ~= '' then cuando_haya_linea(pendiente) end
      return
    end
    pendiente = pendiente .. chunk
    while true do
      local corte = pendiente:find('\n', 1, true)
      if not corte then break end
      local linea = pendiente:sub(1, corte - 1):gsub('\r$', '')
      pendiente = pendiente:sub(corte + 1)
      cuando_haya_linea(linea)
    end
  end
end
