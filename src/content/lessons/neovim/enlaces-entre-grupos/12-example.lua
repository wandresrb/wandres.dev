-- unificar en vez de duplicar: si mañana cambia Function, esto cambia con él
vim.api.nvim_set_hl(0, "@function.builtin", { link = "Function" })
