local function abrir(ruta)
  if type(ruta) ~= "string" then
    error({ code = "EARG", msg = "ruta debe ser string" }, 2)  -- culpa al llamante
  end
end
local ok, e = pcall(abrir, 42)
print(ok, type(e), e.code)          --> false  table  EARG
