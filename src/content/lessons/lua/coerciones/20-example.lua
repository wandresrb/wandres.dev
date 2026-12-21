local function leerPuerto(texto)
  local n = tonumber(texto)
  if not n or math.type(n) ~= "integer" or n < 1 or n > 65535 then
    return nil, "puerto invalido: " .. tostring(texto)
  end
  return n
end
