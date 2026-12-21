-- El unico habito que sostiene todo lo demas: medir lo que crees saber
vim.api.nvim_create_user_command("Medir", function(o)
  local t0 = vim.uv.hrtime()
  vim.cmd(o.args)
  vim.notify(("%s: %.2f ms"):format(o.args, (vim.uv.hrtime() - t0) / 1e6))
end, { nargs = "+", complete = "command" })

-- Y la disciplina que evita que la configuracion se pudra:
--   :checkhealth        una vez al mes
--   :h news             en cada version
--   startuptime         antes y despues de cada plugin nuevo
