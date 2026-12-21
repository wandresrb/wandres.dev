vim.api.nvim_create_user_command('Recientes', function(opts)
  local n = opts.count
  for _, buf in ipairs(vim.api.nvim_list_bufs()) do
    if n <= 0 then break end
    if vim.api.nvim_buf_is_loaded(buf) then
      print(vim.api.nvim_buf_get_name(buf))
      n = n - 1
    end
  end
end, { count = 5, desc = 'Lista los N primeros buffers cargados' })
