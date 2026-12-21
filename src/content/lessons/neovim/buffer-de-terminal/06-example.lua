local function enviar_linea(texto)
  vim.fn.chansend(vim.bo.channel, texto .. '\r')
end
