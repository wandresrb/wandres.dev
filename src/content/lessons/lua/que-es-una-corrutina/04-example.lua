local function hoja()   coroutine.yield("cedo desde tres niveles abajo") end
local function media()  hoja()  end
local function raiz()   media() end

local co = coroutine.create(raiz)
print(coroutine.resume(co))   --> true   cedo desde tres niveles abajo
