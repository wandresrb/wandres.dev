local function cuadrados_explicito(n)
  local co = coroutine.create(function()
    for i = 1, n do coroutine.yield(i, i * i) end
  end)
  return function()
    local ok, a, b = coroutine.resume(co)
    if not ok then error(a, 0) end
    return a, b
  end
end
