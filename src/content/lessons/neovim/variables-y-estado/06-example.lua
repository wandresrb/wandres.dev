-- Un atajo que respeta el contador tecleado por el usuario.
-- Ojo con la tecla: s y S son de flash.nvim en esta guia (leccion 3.3).
vim.keymap.set("n", "<leader>zj", function()
  vim.cmd("normal! " .. vim.v.count1 .. "j")
end, { desc = "Bajar respetando el contador" })
