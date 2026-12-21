local siguiente = coroutine.wrap(function()
  for i = 1, 3 do coroutine.yield(i) end
end)
print(siguiente(), siguiente(), siguiente())   --> 1  2  3
