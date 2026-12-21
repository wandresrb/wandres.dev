local libs = { "coroutine", "package", "string", "utf8",
               "table", "math", "io", "os", "debug" }

local total = 0
for _, nombre in ipairs(libs) do
  local n = 0
  for _ in pairs(_G[nombre]) do n = n + 1 end
  print(string.format("%-10s %3d", nombre, n))
  total = total + n
end

-- la biblioteca basica son los globales que no son tablas de biblioteca
local sueltos = 0
for k, v in pairs(_G) do
  if type(v) ~= "table" then sueltos = sueltos + 1 end
end

print(string.format("%-10s %3d", "base", sueltos))
print("total aproximado:", total + sueltos)
