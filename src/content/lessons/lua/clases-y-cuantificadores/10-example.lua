local function literal(s)
  return (s:gsub("%W", "%%%0"))       -- escapa todo lo no alfanumerico
end

local buscado = literal("total (neto): 3.5%")
print(("el total (neto): 3.5% de ayer"):find(buscado))   --> encuentra la posicion
print(("versión 1.2.3"):match("1%.2%.3"))                --> 1.2.3
