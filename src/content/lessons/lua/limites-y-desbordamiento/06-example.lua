-- suma segura: comprueba antes, no despues
local function suma_segura(a, b)
  if b > 0 and a > math.maxinteger - b then return nil, "desbordamiento por arriba" end
  if b < 0 and a < math.mininteger - b then return nil, "desbordamiento por abajo" end
  return a + b
end

-- multiplicacion: la division entera es el arbitro fiable
local function mul_segura(a, b)
  if a ~= 0 and (a * b) // a ~= b then return nil, "desbordamiento" end
  return a * b
end
