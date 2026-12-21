-- Perfil minimo de un panel que se comporta como los del editor
vim.bo[buf].buftype = "nofile"
vim.bo[buf].bufhidden = "wipe"
vim.bo[buf].swapfile = false
vim.bo[buf].modifiable = false
vim.bo[buf].filetype = "mipanel"          -- permite que el usuario lo enganche
vim.wo[win].wrap = false
vim.wo[win].cursorline = true
vim.wo[win].winhighlight = "Normal:NormalFloat,FloatBorder:FloatBorder,CursorLine:PmenuSel"
