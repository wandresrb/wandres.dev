vim.api.nvim_create_autocmd('TermClose', {
  callback = function(ev)
    if vim.v.event.status == 0 then
      vim.api.nvim_buf_delete(ev.buf, { force = true })   -- éxito: fuera
    end                                                    -- fallo: se queda para leerlo
  end,
})
