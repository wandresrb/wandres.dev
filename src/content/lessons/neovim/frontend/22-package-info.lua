return {
"vuki656/package-info.nvim",
dependencies = { "MunifTanjim/nui.nvim" },
event = { "BufRead package.json" },
config = function()
    require("package-info").setup()
    vim.keymap.set("n", "<leader>ns", "<cmd>PackageInfoShow<cr>",   { desc = "npm: ver versiones" })
    vim.keymap.set("n", "<leader>nu", "<cmd>PackageInfoUpdate<cr>", { desc = "npm: actualizar dependencia" })
    vim.keymap.set("n", "<leader>nd", "<cmd>PackageInfoDelete<cr>", { desc = "npm: borrar dependencia" })
end,
}
