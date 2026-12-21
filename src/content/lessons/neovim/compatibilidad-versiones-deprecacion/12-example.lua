local renombradas = { color = "highlight", ancho = "ventana.ancho" }

local function migrar(opts)
  for viejo, nuevo in pairs(renombradas) do
    if opts[viejo] ~= nil then
      vim.deprecate(("opts.%s"):format(viejo), ("opts.%s"):format(nuevo),
        "2.0.0", "mi-plugin", false)
      opts[nuevo] = opts[nuevo] == nil and opts[viejo] or opts[nuevo]
      opts[viejo] = nil
    end
  end
  return opts
end
