local function anexar(bufnr, lote)
  local win = vim.fn.bufwinid(bufnr)
  local pegado = win ~= -1
    and vim.api.nvim_win_get_cursor(win)[1] == vim.api.nvim_buf_line_count(bufnr)
  vim.api.nvim_buf_set_lines(bufnr, -1, -1, false, lote)
  if pegado then
    vim.api.nvim_win_set_cursor(win, { vim.api.nvim_buf_line_count(bufnr), 0 })
  end
end
