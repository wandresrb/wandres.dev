-- Forma de cadena: comoda, pero exige escapar a mano
vim.cmd("edit " .. vim.fn.fnameescape(ruta))

-- Forma estructurada: cada argumento es un elemento, no un trozo de cadena
vim.cmd.edit(ruta)
vim.cmd.resize({ "+2", mods = { vertical = true } })

-- Y si el nombre contiene % o #, apaga su expansion:
vim.cmd.edit({ ruta, magic = { file = false } })
