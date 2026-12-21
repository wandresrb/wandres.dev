-- Bloqueante: el hilo principal se detiene hasta que el proceso acaba
local salida = vim.fn.system({ "sleep", "3" })
-- Durante esos 3 segundos Neovim no dibuja, no lee teclas, no responde
vim.notify(salida)
