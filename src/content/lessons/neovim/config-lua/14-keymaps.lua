local map = vim.keymap.set

-- Salir a Normal sin estirarse al Esc
map("i", "jk", "<Esc>", { desc = "Salir a Normal" })

-- Limpiar el resaltado de la última búsqueda
map("n", "<Esc>", "<cmd>nohlsearch<cr>", { desc = "Quitar resaltado" })

-- Guardar y cerrar
map("n", "<leader>w", "<cmd>write<cr>", { desc = "Guardar fichero" })
map("n", "<leader>q", "<cmd>quit<cr>",  { desc = "Cerrar ventana" })

-- Moverse entre ventanas
map("n", "<C-h>", "<C-w>h", { desc = "Ventana izquierda" })
map("n", "<C-j>", "<C-w>j", { desc = "Ventana abajo" })
map("n", "<C-k>", "<C-w>k", { desc = "Ventana arriba" })
map("n", "<C-l>", "<C-w>l", { desc = "Ventana derecha" })

-- Mover el bloque seleccionado, reindentando
map("x", "J", ":m '>+1<cr>gv=gv", { desc = "Bajar selección" })
map("x", "K", ":m '<-2<cr>gv=gv", { desc = "Subir selección" })

-- Mantener el cursor centrado en los saltos largos
map("n", "<C-d>", "<C-d>zz",  { desc = "Media pantalla abajo, centrado" })
map("n", "<C-u>", "<C-u>zz",  { desc = "Media pantalla arriba, centrado" })
map("n", "n",     "nzzzv",    { desc = "Siguiente coincidencia, centrada" })
map("n", "N",     "Nzzzv",    { desc = "Anterior coincidencia, centrada" })

-- Pegar encima de una selección sin perder lo copiado (lección 1.2)
map("x", "<leader>p", [["_dP]], { desc = "Pegar sin sobrescribir el registro" })

-- Puntos de deshacer más finos al escribir (lección 1.8)
map("i", "<Space>", "<Space><C-g>u", { desc = "Punto de deshacer" })
map("i", "<CR>",    "<C-g>u<CR>",    { desc = "Punto de deshacer" })
