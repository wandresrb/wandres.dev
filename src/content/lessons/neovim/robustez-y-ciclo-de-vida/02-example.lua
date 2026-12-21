local function ejecutar(cmd, opts, cb)
  if vim.fn.executable(cmd[1]) ~= 1 then
    vim.notify(('no encuentro %s en el PATH'):format(cmd[1]), vim.log.levels.WARN)
    return nil
  end
  local ok, obj = pcall(vim.system, cmd, opts, cb)
  if not ok then
    vim.notify(tostring(obj), vim.log.levels.ERROR)
    return nil
  end
  return obj
end
