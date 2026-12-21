-- repro.lua : configuracion minima, sin tu configuracion personal
vim.env.LAZY_STDPATH = ".repro"
vim.opt.rtp:prepend(vim.fn.expand("~/dev/pico.nvim"))
require("pico").setup({ autoguardar = false })
vim.keymap.set("n", "<leader>r", "<cmd>PicoRecarga<cr>", { desc = "recargar" })
