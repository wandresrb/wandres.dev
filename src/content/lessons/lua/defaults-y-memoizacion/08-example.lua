local fib
fib = setmetatable({[0] = 0, [1] = 1}, {
  __index = function(t, n)
    local v = fib[n - 1] + fib[n - 2]    -- cada llamada consulta el caché
    rawset(t, n, v)
    return v
  end,
})

print(fib[80])               --> 23416728348467685
