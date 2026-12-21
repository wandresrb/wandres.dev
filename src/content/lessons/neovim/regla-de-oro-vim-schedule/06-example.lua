t:start(100, 0, vim.schedule_wrap(function()
  vim.api.nvim_buf_set_lines(0, 0, -1, false, { "todo el cuerpo es seguro" })
  vim.notify("y esto también")
end))
