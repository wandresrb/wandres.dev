local ns_fijo = vim.api.nvim_create_namespace("miplugin.persistente")
local ns_cursor = vim.api.nvim_create_namespace("miplugin.bajo_cursor")

vim.api.nvim_create_autocmd("CursorMoved", {
  callback = function()
    -- Solo se rehace lo barato: lo persistente ni se toca
    vim.api.nvim_buf_clear_namespace(0, ns_cursor, 0, -1)
    -- ... y se vuelve a pintar la anotacion de la linea actual
  end,
})
