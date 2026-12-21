-- Una comprobacion indirecta del internamiento: las claves de tabla
local t = {}
t["clave_corta"] = 1
-- La busqueda no compara bytes: el literal ya es el mismo objeto
-- que se registro al compilar la linea anterior.
print(t["clave" .. "_corta"])       --> 1
