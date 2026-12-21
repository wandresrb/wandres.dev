for _, g in ipairs({ "Normal", "Comment", "Visual", "Pmenu", "DiffText" }) do
  local hl = vim.api.nvim_get_hl(0, { name = g, link = false })
  if vim.tbl_isempty(hl) then vim.notify("sin definir: " .. g) end
end
