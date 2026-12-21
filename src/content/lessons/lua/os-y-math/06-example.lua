local ok, causa, codigo = os.execute("ls /noexiste")
print(ok, causa, codigo)          --> nil  exit  2

local p = assert(io.popen("uname -sr", "r"))
local salida = p:read("a")
local ok2, causa2, codigo2 = p:close()
print(salida, ok2, causa2, codigo2)
