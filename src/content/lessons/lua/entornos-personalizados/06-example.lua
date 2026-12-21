local entorno = {
  print = print,
  pairs = pairs,
  ipairs = ipairs,
  tostring = tostring,
  math = math,               -- ojo: es la MISMA tabla que la tuya
  string = string,
}

local codigo = [[ print("dentro:", math.pi); secreto = 1 ]]

local f, err = load(codigo, "config", "t", entorno)
if not f then error(err) end
local ok, err2 = pcall(f)

print(entorno.secreto)      --> 1     quedo confinado en el entorno
print(secreto)              --> nil   nunca toco el nuestro
