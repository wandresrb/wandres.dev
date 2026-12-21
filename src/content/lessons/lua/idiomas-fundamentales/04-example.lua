-- Version explicita: valida en cualquier version de Lua
local function obtener(cache, k)
  local v = cache[k]
  if v == nil then v = calcular(k); cache[k] = v end
  return v
end

-- Version con metatabla: la tabla se rellena sola al consultarla
local memo = setmetatable({}, {
  __index = function(t, k)
    local v = calcular(k)
    t[k] = v          -- se guarda: la proxima consulta ya no entra aqui
    return v
  end,
})

print(memo[10])   -- calcula y almacena
print(memo[10])   -- lectura directa: la busqueda ya no falla
