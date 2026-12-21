-- todo el manejo de errores del lenguaje cabe aqui
local ok, resultado = pcall(funcion_que_puede_fallar, argumento)
if not ok then
  -- resultado es el valor lanzado por error, de cualquier tipo
end

-- y el idioma cultural para lo que no es excepcional
local f, err = io.open("config.lua")
if not f then return nil, err end
