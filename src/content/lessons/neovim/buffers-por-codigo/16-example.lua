api.nvim_buf_call(buf, function()
  pcall(vim.cmd, "undojoin")
  api.nvim_buf_set_lines(buf, 0, -1, false, nuevas)
end)
