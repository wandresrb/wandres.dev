local o = vim.o

-- Números híbridos: absoluto en la línea actual, relativos alrededor
o.number = true
o.relativenumber = true

-- Indentación
o.tabstop = 2          -- ancho visual de un tabulador
o.shiftwidth = 2       -- lo que mueve un nivel de indentación
o.expandtab = true     -- tabuladores a espacios
o.smartindent = true

-- Búsqueda (lecciones 0.3 y 1.3)
o.ignorecase = true    -- ignora mayúsculas...
o.smartcase = true     -- ...salvo que escribas alguna
o.inccommand = "split" -- previsualiza :s en una ventana aparte

-- Interfaz
o.termguicolors = true -- 24 bits de color
o.signcolumn = "yes"   -- columna de signos SIEMPRE visible
o.cursorline = true
o.scrolloff = 8        -- margen al llegar a un borde
o.wrap = false
o.laststatus = 3       -- una sola barra de estado para todas las ventanas
o.confirm = true       -- al salir con cambios, pregunta en vez de fallar

-- Dónde se abren las ventanas nuevas (lección 1.1)
o.splitright = true
o.splitbelow = true

-- Ficheros y persistencia (lección 1.8)
o.swapfile = false
o.undofile = true

-- Plegado (lección 1.7): activo pero abierto de par en par
o.foldlevelstart = 99
o.foldtext = ""

-- Respuesta
o.updatetime = 250     -- diagnósticos y avisos más ágiles
o.timeoutlen = 400     -- ventana para completar una secuencia de teclas

-- Lo que Neovim trae dentro y hay que pedir
vim.cmd.packadd("cfilter")   -- :Cfilter para la quickfix (lección 1.6)
