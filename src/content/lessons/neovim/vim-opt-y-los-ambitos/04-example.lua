-- Sin vim.opt: cirugia de cadenas, fragil y no componible
vim.o.listchars = "tab:> ,trail:-,nbsp:+"
vim.o.shortmess = vim.o.shortmess .. "c"

-- Con vim.opt: estructura de datos real y operaciones componibles
vim.opt.listchars = { tab = "> ", trail = "-", nbsp = "+" }
vim.opt.shortmess:append("c")
vim.opt.wildignore:append({ "*.o", "*.pyc", "node_modules/**" })
vim.opt.wildignore:prepend("*.tmp")
vim.opt.path:remove("/usr/include")
vim.opt.formatoptions:remove({ "c", "r", "o" })

-- Y para leer como estructura, el metodo :get()
vim.print(vim.opt.listchars:get())   -- { tab = "> ", trail = "-", nbsp = "+" }
