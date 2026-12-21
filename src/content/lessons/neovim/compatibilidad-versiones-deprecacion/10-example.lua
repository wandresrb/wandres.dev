function M.funcion_vieja(...)
  vim.deprecate("mi-plugin.funcion_vieja", "mi-plugin.funcion_nueva", "2.0.0", "mi-plugin")
  return M.funcion_nueva(...)
end
