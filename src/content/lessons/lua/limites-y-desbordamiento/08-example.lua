-- hash FNV de 64 bits: la envoltura forma parte del algoritmo
local function fnv1a(s)
  local h = 0xcbf29ce484222325
  for i = 1, #s do
    h = h ~ s:byte(i)
    h = h * 0x100000001b3          -- desborda a proposito, y esta definido
  end
  return h
end
