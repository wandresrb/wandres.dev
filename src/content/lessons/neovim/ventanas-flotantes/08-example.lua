-- Seguir al cursor sin recrear nada
vim.api.nvim_win_set_config(win, { relative = "cursor", row = 1, col = 0 })

-- Leer la geometria vigente antes de decidir
local cfg = vim.api.nvim_win_get_config(win)
if cfg.relative ~= "" then                      -- cadena vacia = ventana normal
  vim.api.nvim_win_set_config(win, { width = math.min(cfg.width + 10, vim.o.columns - 4) })
end
