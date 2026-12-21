au("TermOpen", {
  group = aug("terminal_limpio", { clear = true }),
  callback = function()
    vim.opt_local.number = false
    vim.opt_local.relativenumber = false
    vim.opt_local.signcolumn = "no"
    vim.opt_local.spell = false
    -- Al abrirse, empieza escribiendo: es lo que quieres el 100% de las veces
    vim.cmd.startinsert()
  end,
})
