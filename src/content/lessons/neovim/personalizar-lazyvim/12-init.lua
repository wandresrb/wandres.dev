vim.pack.add({ { src = "https://github.com/folke/zen-mode.nvim" } })

require("zen-mode").setup({})
vim.keymap.set("n", "<leader>uz", "<cmd>ZenMode<cr>", { desc = "Modo zen" })
