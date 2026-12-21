local params = vim.lsp.util.make_position_params(0, "utf-8")
local cliente = vim.lsp.get_clients({ bufnr = 0 })[1]

-- Asincrona: devuelve el id emitido y una funcion para cancelarla.
local ok, id_peticion = cliente:request("textDocument/definition", params,
  function(err, resultado, ctx)
    if err then
      vim.notify("fallo " .. err.code .. ": " .. err.message, vim.log.levels.WARN)
      return
    end
    vim.print(resultado)
  end, 0)

-- Sincrona: util solo para depurar, porque bloquea el hilo de la interfaz.
local respuesta = cliente:request_sync("textDocument/hover", params, 1000, 0)
