local n = 0
local function siguiente()
  n = n + 1
  return pool[n]
end

siguiente():activar()               -- una sola llamada a siguiente
siguiente().activar(siguiente())    -- dos llamadas: objetos distintos
