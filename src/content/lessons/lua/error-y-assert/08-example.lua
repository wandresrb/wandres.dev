local function comprobarNumero(v, pos, nombre, nivel)
  if type(v) ~= "number" then
    error(string.format("argumento %d de %s: se esperaba number, llego %s",
                        pos, nombre, type(v)), (nivel or 2) + 1)
  end
end

function M.escalar(v, factor)
  comprobarNumero(factor, 2, "escalar", 2)   -- culpa a quien llamo a escalar
  return v * factor
end
