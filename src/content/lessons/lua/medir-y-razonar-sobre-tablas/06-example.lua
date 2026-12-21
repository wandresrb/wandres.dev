local function perfil(t)
  local densas, resto, maxima = 0, 0, 0
  for k in pairs(t) do
    if math.type(k) == "integer" and k >= 1 then
      densas = densas + 1
      if k > maxima then maxima = k end
    else
      resto = resto + 1
    end
  end
  -- Si densas y maxima coinciden, las claves enteras forman una
  -- secuencia perfecta y con casi total seguridad viven en el vector.
  return densas, resto, maxima, densas == maxima
end
