vim.pack.add({
{ src = "https://github.com/brenoprata10/nvim-highlight-colors" },
})

vim.opt.termguicolors = true
require("nvim-highlight-colors").setup({
render = "virtual",
enable_tailwind = true,
})
