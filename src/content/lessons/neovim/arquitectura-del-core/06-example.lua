-- Arrancar un Neovim embebido y actuar como su interfaz
local ch = vim.fn.jobstart({ "nvim", "--embed", "--headless" }, { rpc = true })
vim.rpcrequest(ch, "nvim_ui_attach", 80, 24, {
  ext_linegrid = true,      -- rejilla de celdas con atributos por indice
  ext_messages = true,      -- los mensajes te llegan como eventos, no como texto pintado
  ext_popupmenu = true,     -- el menu de autocompletado lo dibujas tu
})
vim.rpcnotify(ch, "nvim_input", "ihola desde fuera")
