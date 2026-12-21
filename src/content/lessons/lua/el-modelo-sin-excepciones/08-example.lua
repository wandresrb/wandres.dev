local MI_ERROR = {}            -- identidad unica, imposible de duplicar

local function lanzarMio(datos)
  error(setmetatable(datos, MI_ERROR))
end

local ok, err = pcall(operacion)
if not ok then
  if getmetatable(err) == MI_ERROR then
    tratarLocalmente(err)      -- es mio, se lo que contiene
  else
    error(err, 0)              -- no es mio, no lo entiendo, sube
  end
end
