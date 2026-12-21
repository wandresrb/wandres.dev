-- Apagar y encender solo la presentacion, sin tocar clientes
vim.keymap.set("n", "<leader>dd", function()
  vim.diagnostic.enable(not vim.diagnostic.is_enabled({ bufnr = 0 }), { bufnr = 0 })
end, { desc = "alternar diagnosticos del buffer" })

-- Silenciar un unico productor y dejar el resto visible
vim.diagnostic.enable(false, { ns_id = ns })

-- Retirar lo publicado por un productor sin desactivarlo
vim.diagnostic.reset(ns, 0)
