local function amortiguar(ms, fn)
  local timer = vim.uv.new_timer()
  return function(...)
    local args = { ... }
    timer:stop()
    timer:start(ms, 0, vim.schedule_wrap(function() fn(unpack(args)) end))
  end
end

local refrescar = amortiguar(150, function(args)
  if vim.api.nvim_buf_is_valid(args.buf) then calcular_algo_caro(args.buf) end
end)

vim.api.nvim_create_autocmd({ "TextChanged", "TextChangedI" }, { callback = refrescar })
