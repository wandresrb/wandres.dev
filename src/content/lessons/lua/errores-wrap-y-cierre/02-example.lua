local co = coroutine.create(function()
  coroutine.yield("voy bien")
  error({ codigo = 42, mensaje = "algo se torcio" })
end)

print(coroutine.resume(co))              --> true   voy bien
local ok, err = coroutine.resume(co)
print(ok, type(err), err.codigo)         --> false  table  42
print(coroutine.status(co))              --> dead
