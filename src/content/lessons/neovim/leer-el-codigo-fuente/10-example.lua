-- Instrumentar en vivo lo que estas leyendo, sin recompilar
local n = 0
vim.api.nvim_buf_attach(0, false, {
  on_bytes = function() n = n + 1 end,
})
vim.keymap.set("n", "<leader>c", function() vim.notify("cambios: " .. n) end)
