setmetatable(_G, {
  __newindex = function(t, k, v)
    print(("nueva global %s en %s"):format(k, debug.traceback("", 2):match("[^\n]*")))
    rawset(t, k, v)
  end,
  __index = function(_, k)
    error("lectura de global no declarada: " .. tostring(k), 2)
  end,
})
