local function crear_contador()
  local n = 0                      -- upvalue capturado abajo
  return function()
    n = n + 1
    return n
  end
end
local a, b = crear_contador(), crear_contador()
print(a(), a(), b())               --> 1  2  1   estados independientes
