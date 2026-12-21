local function dividir(a, b)
  if b == 0 then return nil, "division por cero" end
  return math.floor(a / b), a % b
end

local q, r = dividir(17, 5)     --> q = 3, r = 2
local ok, err = dividir(1, 0)   --> ok = nil, err = "division por cero"
