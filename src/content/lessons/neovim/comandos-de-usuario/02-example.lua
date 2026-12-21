vim.api.nvim_create_user_command('Ordenar', function(opts)
  local ini, fin = opts.line1, opts.line2
  local lineas = vim.api.nvim_buf_get_lines(0, ini - 1, fin, false)
  table.sort(lineas, function(a, b)
    if opts.bang then return a > b end
    return a < b
  end)
  vim.api.nvim_buf_set_lines(0, ini - 1, fin, false, lineas)
end, {
  range = '%',
  bang = true,
  desc = 'Ordena el rango indicado; con bang, en orden inverso',
})
