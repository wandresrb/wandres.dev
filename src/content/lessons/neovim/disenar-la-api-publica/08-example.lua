-- Culpa del programador: revienta pronto y con el nombre del campo
function M.abrir(id)
  vim.validate("id", id, "number")
  ...
end

-- Resultado legitimo del mundo: dos valores, nunca un error
---@return string|nil contenido
---@return string|nil error
function M.leer(ruta) ... end
