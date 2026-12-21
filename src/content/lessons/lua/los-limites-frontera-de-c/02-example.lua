local co = coroutine.create(function()
  table.sort({ 3, 1, 2 }, function(a, b)
    coroutine.yield()      -- la comparacion la invoca C
    return a < b
  end)
end)
print(coroutine.resume(co))
--> false  attempt to yield across a C-call boundary
