-- tolerancia absoluta: valida solo cerca de cero
local function cerca_abs(a, b, eps)
  return math.abs(a - b) <= (eps or 1e-9)
end

-- tolerancia relativa: escala con la magnitud
local function cerca_rel(a, b, eps)
  eps = eps or 1e-9
  local d = math.abs(a - b)
  if d == 0 then return true end
  return d <= eps * math.max(math.abs(a), math.abs(b))
end

-- combinada: lo que casi siempre quieres
local function cerca(a, b, eps)
  eps = eps or 1e-9
  return math.abs(a - b) <= eps * math.max(1.0, math.abs(a), math.abs(b))
end
