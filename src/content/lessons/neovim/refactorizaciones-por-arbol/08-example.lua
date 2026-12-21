-- Envolver el nodo bajo el cursor en un bloque protegido
vim.keymap.set("n", "<leader>rp", function()
  local n = vim.treesitter.get_node()
  if not n then return end
  local sr, sc, er, ec = n:range()
  local txt = vim.treesitter.get_node_text(n, 0)
  vim.api.nvim_buf_set_text(0, sr, sc, er, ec, { "pcall(function() return " .. txt .. " end)" })
end, { desc = "envolver expresion" })
