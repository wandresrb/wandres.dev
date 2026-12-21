-- El editor como cliente de su plugin remoto: la simetria del protocolo
local ch = vim.fn.jobstart({ "python3", "servidor.py" }, { rpc = true })
local resultado = vim.rpcrequest(ch, "analizar", vim.api.nvim_buf_get_name(0))

-- Y al reves: el proceso hijo puede llamarnos en cualquier momento,
-- porque cada extremo del canal puede emitir peticiones y notificaciones.
vim.api.nvim_create_user_command("Chans", function()
  for _, c in ipairs(vim.api.nvim_list_chans()) do
    print(c.id, c.mode, vim.inspect(c.client and c.client.name or "?"))
  end
end, {})
