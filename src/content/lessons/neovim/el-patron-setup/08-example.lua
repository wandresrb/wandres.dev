M._configurado = false

function M.setup(opts)
  M.options = vim.tbl_deep_extend("force", vim.deepcopy(M.defaults), opts or {})
  validar(M.options)

  -- Efectos idempotentes: crear el grupo con clear vacia el anterior
  local grupo = vim.api.nvim_create_augroup("Pico", { clear = true })
  vim.api.nvim_create_autocmd("VimLeavePre", { group = grupo, callback = M.guardar })
  for accion, tecla in pairs(M.options.atajos) do
    vim.keymap.set("n", tecla, function() M[accion]() end, { desc = "pico " .. accion })
  end

  M._configurado = true
  return M
end

-- Cualquier punto de entrada publico tolera que setup no se haya llamado
function M.get()
  if not M._configurado then M.setup({}) end
  return M.options
end
