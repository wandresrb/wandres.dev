-- Trabajo diferido: no urgente, tras el arranque interactivo
vim.api.nvim_create_autocmd("User", {
  pattern = "VeryLazy",
  once = true,
  desc = "Carga integraciones pesadas cuando el editor ya responde",
  callback = function()
    require("dios.integraciones").iniciar()
  end,
})
