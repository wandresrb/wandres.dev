local function mover_ventana(dir)
  return function() vim.cmd.wincmd(dir) end
end
for _, dir in ipairs({ "h", "j", "k", "l" }) do
  vim.keymap.set("n", "<C-" .. dir .. ">", mover_ventana(dir), { desc = "Ir a " .. dir })
end
