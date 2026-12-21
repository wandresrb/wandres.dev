local co = coroutine.create(function()
  coroutine.yield("a")
  return "b"
end)

print(coroutine.resume(co), coroutine.status(co))   --> true a  suspended
print(coroutine.resume(co), coroutine.status(co))   --> true b  dead
print(coroutine.resume(co))                         --> false  cannot resume dead coroutine
