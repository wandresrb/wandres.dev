-- tests/minimal_init.lua: entorno reproducible y minimo
vim.opt.runtimepath:append(".")                          -- el plugin bajo prueba
vim.opt.runtimepath:append(vim.env.HOME .. "/.local/share/nvim/lazy/plenary.nvim")
vim.cmd("runtime plugin/plenary.vim")
vim.opt.swapfile = false
