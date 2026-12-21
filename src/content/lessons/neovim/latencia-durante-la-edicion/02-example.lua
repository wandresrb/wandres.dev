-- Peligroso: se ejecuta dentro del contexto rapido de la biblioteca de eventos
local t = vim.uv.new_timer()
t:start(200, 0, function()
  vim.api.nvim_buf_set_lines(0, 0, -1, false, {})  -- fallara
end)

-- Correcto: aplazado al bucle principal
t:start(200, 0, vim.schedule_wrap(function()
  vim.api.nvim_buf_set_lines(0, 0, -1, false, {})
end))
