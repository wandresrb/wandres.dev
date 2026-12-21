vim.loader.enable()                         -- al principio del init.lua
vim.loader.reset(vim.fn.stdpath("config"))  -- invalida lo cacheado de una ruta
