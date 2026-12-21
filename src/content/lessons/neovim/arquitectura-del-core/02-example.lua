-- Levantar un canal y hablar con otra instancia como si fueras un cliente externo
vim.fn.serverstart("/tmp/nvim.sock")     -- en la instancia servidora
-- ... y desde otra instancia cualquiera:
local ch = vim.fn.sockconnect("pipe", "/tmp/nvim.sock", { rpc = true })
vim.rpcrequest(ch, "nvim_buf_set_lines", 0, 0, -1, false, { "escrito desde fuera" })
vim.rpcnotify(ch, "nvim_command", "write")   -- sin esperar respuesta
print(vim.inspect(vim.rpcrequest(ch, "nvim_get_mode")))
