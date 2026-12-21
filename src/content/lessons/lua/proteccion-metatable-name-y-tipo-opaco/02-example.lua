local mt = {
  __index = { saludar = function() return "hola" end },
  __metatable = "protegida",       -- cualquier valor sirve; una cadena es lo habitual
}

local obj = setmetatable({}, mt)

print(getmetatable(obj))           -- protegida   (no la tabla real)
print(obj.saludar())               -- hola        (los metametodos siguen activos)

local ok, err = pcall(setmetatable, obj, {})
print(ok, err)                     -- false  cannot change a protected metatable
