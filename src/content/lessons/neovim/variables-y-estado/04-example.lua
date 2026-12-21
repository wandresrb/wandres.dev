vim.g.config = { tema = "oscuro", nivel = 3 }

vim.g.config.tema = "claro"       -- NO tiene efecto
print(vim.g.config.tema)          -- sigue siendo "oscuro"

-- El patron correcto: leer, modificar la copia, reescribir entero
local c = vim.g.config
c.tema = "claro"
vim.g.config = c
