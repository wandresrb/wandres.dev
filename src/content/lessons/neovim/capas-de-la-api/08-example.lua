-- Puerta ex: semantica de usuario completa, solo sobre el buffer actual
vim.cmd("normal! Gonueva linea")

-- Puerta Vimscript: indices desde uno, sin tocar el cursor
vim.fn.append(vim.fn.line("$"), "nueva linea")

-- Puerta API: indices desde cero, cualquier buffer, sin efectos colaterales
vim.api.nvim_buf_set_lines(0, -1, -1, false, { "nueva linea" })
