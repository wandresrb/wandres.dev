-- 1) Bootstrap: clonar lazy.nvim la primera vez
local lazypath = vim.fn.stdpath("data") .. "/lazy/lazy.nvim"
if not (vim.uv or vim.loop).fs_stat(lazypath) then
  vim.fn.system({
    "git", "clone", "--filter=blob:none", "--branch=stable",
    "https://github.com/folke/lazy.nvim.git", lazypath,
  })
end

-- 2) Ponerlo al principio del runtimepath para poder hacer require
vim.opt.rtp:prepend(lazypath)

-- 3) Arrancarlo, diciéndole DÓNDE están tus specs
require("lazy").setup({
  spec = { { import = "plugins" } },   -- importa todo lua/plugins/*.lua
  checker = { enabled = true, notify = false },
  ui = { border = "rounded" },
})
