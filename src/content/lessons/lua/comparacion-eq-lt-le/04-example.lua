local Conj = {}
Conj.__index = Conj

function Conj.__le(a, b)             -- inclusion: orden PARCIAL
  for k in pairs(a.e) do
    if not b.e[k] then return false end
  end
  return true
end

function Conj.__lt(a, b)
  return Conj.__le(a, b) and not Conj.__le(b, a)
end
