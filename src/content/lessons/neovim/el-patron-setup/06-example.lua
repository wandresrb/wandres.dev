local function validar(o)
  vim.validate("ruta",         o.ruta,         "string")
  vim.validate("filetype",     o.filetype,     "string")
  vim.validate("autoguardar",  o.autoguardar,  "boolean")
  vim.validate("ventana",      o.ventana,      "table")
  vim.validate("ventana.ancho", o.ventana.ancho, function(v)
    return type(v) == "number" and v > 0 and v <= 1
  end, "numero entre 0 y 1 como fraccion de la pantalla")
end

function M.setup(opts)
  opts = opts or {}
  local desconocidas = vim.tbl_filter(function(k)
    return M.defaults[k] == nil
  end, vim.tbl_keys(opts))
  if #desconocidas > 0 then
    vim.notify("pico: opciones desconocidas: " .. table.concat(desconocidas, ", "),
      vim.log.levels.WARN)
  end

  M.options = vim.tbl_deep_extend("force", vim.deepcopy(M.defaults), opts)
  validar(M.options)
  return M
end
