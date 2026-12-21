vim.system({ 'cargo', 'build' }, {
  text = true,
  stdout = function(err, chunk)
    if err then return end
    if chunk == nil then return end   -- fin de la tubería
    -- chunk es un trozo cualquiera, no una línea
  end,
}, on_exit)
