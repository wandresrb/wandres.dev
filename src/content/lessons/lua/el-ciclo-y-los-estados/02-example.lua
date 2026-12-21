local co = coroutine.create(function(...)
  print("esta linea no se ha impreso aun")
  return "listo"
end)

print(type(co), coroutine.status(co))   --> thread   suspended
