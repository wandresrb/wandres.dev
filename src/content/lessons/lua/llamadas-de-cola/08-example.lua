-- Reconocedor de numeros con signo, un estado por funcion
local inicio, signo, digitos

function inicio(s, i)
  local c = s:sub(i, i)
  if c == "+" or c == "-" then return signo(s, i + 1) end
  return signo(s, i)
end

function signo(s, i)
  if s:sub(i, i):match("%d") then return digitos(s, i + 1) end
  return false
end

function digitos(s, i)
  if i > #s then return true end
  if s:sub(i, i):match("%d") then return digitos(s, i + 1) end
  return false
end

print(inicio("-4096", 1))      --> true
print(inicio("12a", 1))        --> false
