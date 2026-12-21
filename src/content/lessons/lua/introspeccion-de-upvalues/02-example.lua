local function fabrica()
  local secreto = 42
  local paso = 1
  return function() secreto = secreto + paso; return secreto end
end

local f = fabrica()

local i = 1
while true do
  local nombre, valor = debug.getupvalue(f, i)
  if not nombre then break end
  print(i, nombre, valor)
  i = i + 1
end
--> 1  secreto  42
--> 2  paso     1

debug.setupvalue(f, 1, 1000)
print(f())   --> 1001
