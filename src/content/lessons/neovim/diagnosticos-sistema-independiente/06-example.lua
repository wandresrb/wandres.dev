-- Cuantos errores hay en TODO el proyecto abierto
local total = 0
for _, b in ipairs(vim.api.nvim_list_bufs()) do
  local c = vim.diagnostic.count(b, { severity = vim.diagnostic.severity.ERROR })
  total = total + (c[vim.diagnostic.severity.ERROR] or 0)
end

-- Saltar solo entre errores, ignorando avisos y pistas.
-- Los corchetes son el territorio de los saltos; ]d y [d ya existen de fabrica.
vim.keymap.set("n", "]e", function()
  vim.diagnostic.jump({ count = 1, severity = vim.diagnostic.severity.ERROR })
end, { desc = "siguiente error" })

vim.keymap.set("n", "[e", function()
  vim.diagnostic.jump({ count = -1, severity = vim.diagnostic.severity.ERROR })
end, { desc = "error anterior" })

-- Volcar los hallazgos a la lista quickfix como agenda de trabajo.
-- Las acciones viven bajo el prefijo de lider, nunca en teclas nativas.
vim.keymap.set("n", "<leader>dq", function()
  vim.diagnostic.setqflist({
    severity = { min = vim.diagnostic.severity.WARN },
    -- 0.12: transforma o descarta cada entrada antes de que llegue a la lista
    format = function(d)
      if d.source == "estilo" then return nil end
      return ("%s [%s]"):format(d.message, d.source or "?")
    end,
  })
end, { desc = "diagnosticos al quickfix" })
