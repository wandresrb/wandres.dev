local function siguienteCelda(m, k)
  k = k + 1
  if k > m.filas * m.cols then return end
  local f = (k - 1) // m.cols + 1
  local c = (k - 1) % m.cols + 1
  return k, f, c, m.datos[k]      -- posicion, fila, columna, valor
end

local function celdas(m)
  return siguienteCelda, m, 0
end

local m = { filas = 2, cols = 3, datos = { 1, 2, 3, 4, 5, 6 } }
for _, f, c, v in celdas(m) do print(f, c, v) end
