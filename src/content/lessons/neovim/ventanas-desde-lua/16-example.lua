-- como :setlocal, sin envenenar la plantilla
vim.wo[win][0].number = false
vim.wo[win][0].wrap = false

-- lo mismo, con la API y ambito declarado
api.nvim_set_option_value("winhighlight", "Normal:NormalFloat",
                          { win = win, scope = "local" })
