do
  local f, s, ctrl, cerrador = explist   -- ajuste a cuatro valores, una sola vez
  local guardia <close> = cerrador       -- Lua 5.4 y posteriores
  while true do
    local k, v = f(s, ctrl)              -- una llamada por vuelta
    if k == nil then break end           -- condicion de parada
    ctrl = k                             -- el primer valor pasa a ser el control
    cuerpo                               -- k y v son locales de esta vuelta
  end
end
