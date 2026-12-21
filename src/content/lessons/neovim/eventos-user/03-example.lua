-- Suscribirse: quien escucha no sabe ni le importa quien emite
vim.api.nvim_create_autocmd("User", {
  group = vim.api.nvim_create_augroup("dios_proyecto", { clear = true }),
  pattern = "DiosProyectoAbierto",
  desc = "Configura la sesion segun el proyecto detectado",
  callback = function(args)
    local info = args.data
    vim.notify(("Proyecto %s en %s"):format(info.tipo, info.raiz))
  end,
})
