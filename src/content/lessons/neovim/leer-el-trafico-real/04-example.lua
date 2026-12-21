-- Medir la latencia real de un metodo, cliente arriba, sin tocar el resto.
local function cronometrar(metodo)
  local original = vim.lsp.handlers[metodo]
  local emitido = {}

  vim.lsp.handlers[metodo] = function(err, result, ctx, cfg)
    local t0 = emitido[ctx.params and ctx.params.position and ctx.bufnr or 0]
    if t0 then
      vim.notify(("%s tardo %d ms"):format(metodo, (vim.uv.hrtime() - t0) / 1e6))
    end
    return original and original(err, result, ctx, cfg)
  end

  return function(bufnr) emitido[bufnr] = vim.uv.hrtime() end
end

local marcar = cronometrar("textDocument/hover")
vim.keymap.set("n", "K", function()
  marcar(vim.api.nvim_get_current_buf())
  vim.lsp.buf.hover()
end)
