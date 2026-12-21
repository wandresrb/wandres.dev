local f = assert(io.open("enorme.log", "rb"))
local total = 0
while true do
  local bloque = f:read(64 * 1024)
  if not bloque then break end
  total = total + #bloque
end
f:close()
print("bytes leidos:", total)
