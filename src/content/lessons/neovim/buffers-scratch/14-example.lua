local function render(b, lineas)
  if not api.nvim_buf_is_valid(b) then return end
  vim.bo[b].modifiable = true
  api.nvim_buf_set_lines(b, 0, -1, false, lineas)
  vim.bo[b].modifiable = false
  vim.bo[b].modified = false
end
