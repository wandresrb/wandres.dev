-- enlazar una captura poco frecuente a un grupo ya existente
vim.api.nvim_set_hl(0, "@constant.macro", { link = "@constant" })

-- o darle atributos propios solo en un lenguaje
vim.api.nvim_set_hl(0, "@variable.parameter.lua", { italic = true })
