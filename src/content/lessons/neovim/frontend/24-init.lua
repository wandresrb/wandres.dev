vim.pack.add({
{ src = "https://github.com/MunifTanjim/nui.nvim" },
{ src = "https://github.com/vuki656/package-info.nvim" },
})

require("package-info").setup()
vim.keymap.set("n", "<leader>ns", "<cmd>PackageInfoShow<cr>",   { desc = "npm: ver versiones" })
vim.keymap.set("n", "<leader>nu", "<cmd>PackageInfoUpdate<cr>", { desc = "npm: actualizar dependencia" })
vim.keymap.set("n", "<leader>nd", "<cmd>PackageInfoDelete<cr>", { desc = "npm: borrar dependencia" })
