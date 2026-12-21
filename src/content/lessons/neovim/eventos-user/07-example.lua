local grupo = vim.api.nvim_create_augroup("dios_bus", { clear = true })

-- Varios eventos, un solo receptor
vim.api.nvim_create_autocmd("User", {
  group = grupo,
  pattern = { "DiosProyectoAbierto", "DiosProyectoCerrado" },
  callback = function(args)
    -- args.match contiene el nombre concreto que disparo
    require("dios.estado").sincronizar(args.match, args.data)
  end,
})

-- Una familia entera por comodin
vim.api.nvim_create_autocmd("User", {
  group = grupo,
  pattern = "Dios*",
  desc = "Traza de todos los eventos propios",
  callback = function(args)
    require("dios.log").registrar(args.match, args.data)
  end,
})
