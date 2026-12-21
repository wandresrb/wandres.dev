local function memoizar(f)
  return setmetatable({}, {
    __index = function(t, k)
      local v = f(k)
      rawset(t, k, v)
      return v
    end,
  })
end

local cuadrados = memoizar(function(n) return n * n end)
print(cuadrados[12])         --> 144, calculado
print(cuadrados[12])         --> 144, leído
