local function cuadrados(n)
  return coroutine.wrap(function()
    for i = 1, n do
      coroutine.yield(i, i * i)
    end
  end)
end

for i, c in cuadrados(4) do
  print(i, c)   --> 1 1 / 2 4 / 3 9 / 4 16
end
