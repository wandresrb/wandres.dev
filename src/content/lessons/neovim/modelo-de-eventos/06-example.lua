vim.api.nvim_create_autocmd("BufWritePre", {
  callback = function(args)
    -- args.id     numero del autocomando; con el puedes borrarlo via nvim_del_autocmd
    -- args.event  nombre del evento: util si registraste varios en la misma llamada
    -- args.group  identificador numerico del grupo, o nil
    -- args.match  el texto contra el que se compara el patron
    -- args.buf    numero del buffer afectado
    -- args.file   nombre de archivo expandido del buffer
    -- args.data   carga util arbitraria, solo en ciertos eventos
    vim.print(args)
  end,
})
