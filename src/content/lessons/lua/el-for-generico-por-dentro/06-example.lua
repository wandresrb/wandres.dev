local function lineasDe(ruta)
  local fh = assert(io.open(ruta, "r"))
  local recurso = setmetatable({}, {
    __close = function() fh:close() end,
  })
  return function()            -- funcion iteradora
    return fh:read("l")
  end, nil, nil, recurso       -- f, estado, control, cierre
end

for linea in lineasDe("datos.txt") do
  if linea:match("^#") then break end   -- el fichero se cierra igual
  print(linea)
end
