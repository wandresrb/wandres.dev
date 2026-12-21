local perezoso = setmetatable({}, {
  __index = function(t, k)                 -- solo se llama si k NO existe
    local v = cargar_caro(k)
    rawset(t, k, v)                        -- cachea sin redisparar el gancho
    return v
  end,
})                                         -- perezoso.lsp carga bajo demanda
