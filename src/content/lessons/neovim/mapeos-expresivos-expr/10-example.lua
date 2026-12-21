-- Salida 1: diferir el efecto al siguiente ciclo del bucle de eventos
vim.keymap.set('n', '<leader>x', function()
  vim.schedule(function()
    vim.api.nvim_buf_set_lines(0, 0, 0, false, { '-- generado --' })
  end)
  return '<Ignore>'
end, { expr = true, desc = 'Efecto diferido desde un mapeo expresivo' })

-- Salida 2: devolver teclas que ejecuten el efecto después de la evaluación
vim.keymap.set('n', '<leader>y', function()
  return '<Cmd>lua require("dios.acciones").generar()<CR>'
end, { expr = true, desc = 'El efecto ocurre al interpretar las teclas devueltas' })
