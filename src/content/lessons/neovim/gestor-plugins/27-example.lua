vim.api.nvim_create_autocmd("BufReadPre", {
once = true,
callback = function()
    vim.pack.add({ { src = "https://github.com/folke/which-key.nvim" } })
    require("which-key").setup({ preset = "modern" })
end,
})
