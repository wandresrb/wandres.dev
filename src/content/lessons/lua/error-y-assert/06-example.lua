local M = {}

function M.dividir(a, b)
  if b == 0 then
    error("el divisor no puede ser cero", 2)   -- culpa a quien llamo a dividir
  end
  return a / b
end

M.dividir(1, 0)   --> programa.lua:12: el divisor no puede ser cero
