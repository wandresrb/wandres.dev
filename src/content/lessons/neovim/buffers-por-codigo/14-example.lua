local function escribir(b, lineas)
  vim.bo[b].modifiable = true
  api.nvim_buf_set_lines(b, 0, -1, false, lineas)
  vim.bo[b].modifiable = false
end
