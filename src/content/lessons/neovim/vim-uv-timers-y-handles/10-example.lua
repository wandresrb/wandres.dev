local M = { timers = {} }

function M.programar(ms, fn)
  local t = uv.new_timer()
  M.timers[#M.timers + 1] = t
  t:start(ms, 0, vim.schedule_wrap(fn))
  return t
end

function M.limpiar()
  for _, t in ipairs(M.timers) do
    if not t:is_closing() then
      t:stop()
      t:close()
    end
  end
  M.timers = {}
end

vim.api.nvim_create_autocmd("VimLeavePre", { callback = M.limpiar })
