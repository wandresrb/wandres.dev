vim.bo[bufnr].shiftwidth = 4        -- ese buffer, como :setlocal
vim.wo[winid].wrap = false          -- esa ventana, como :set (deja plantilla)
vim.wo[0][0].number = false         -- esta ventana Y este buffer, como :setlocal

-- El acceso completo esta en la API, con ambito explicito
vim.api.nvim_set_option_value("shiftwidth", 4, { buf = bufnr })
local v = vim.api.nvim_get_option_value("wrap", { win = winid })
vim.api.nvim_set_option_value("makeprg", "gmake", { scope = "global" })
