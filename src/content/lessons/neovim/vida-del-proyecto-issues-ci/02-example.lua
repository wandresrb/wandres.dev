-- repro.lua : ejecutar con  nvim --clean -u repro.lua
local raiz = vim.fn.stdpath("run") .. "/mi-plugin-repro"
for _, sub in ipairs({ "data", "state", "cache", "config" }) do
  vim.env[("XDG_%s_HOME"):format(sub:upper())] = raiz .. "/" .. sub
end

local lazy = raiz .. "/data/nvim/lazy/lazy.nvim"
if not vim.uv.fs_stat(lazy) then
  vim.fn.system({ "git", "clone", "--filter=blob:none",
    "https://github.com/folke/lazy.nvim.git", lazy })
end
vim.opt.runtimepath:prepend(lazy)

require("lazy").setup({
  { "autor/mi-plugin", opts = {} },
}, { root = raiz .. "/data/nvim/lazy" })
