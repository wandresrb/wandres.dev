local M = { listo = false }

function M.anunciar()
  M.listo = true
  vim.api.nvim_exec_autocmds("User", { pattern = "DiosListo", data = { fase = "final" } })
end

-- Suscriptor robusto: actua ya si llego tarde, espera si llego pronto
function M.cuando_listo(fn)
  if M.listo then
    return vim.schedule(fn)
  end
  vim.api.nvim_create_autocmd("User", { pattern = "DiosListo", once = true, callback = fn })
end

return M
