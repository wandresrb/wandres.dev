-- Toda función aplazada debe revalidar sus supuestos
vim.schedule(function()
  if not vim.api.nvim_buf_is_valid(bufnr) then return end
  if vim.api.nvim_get_current_buf() ~= bufnr then return end
  vim.api.nvim_buf_set_lines(bufnr, 0, -1, false, lineas)
end)
