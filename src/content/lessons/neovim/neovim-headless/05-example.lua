-- tests/minimal_init.lua: construir el entorno desde cero, sin suponer nada
local raiz = vim.fn.fnamemodify(vim.fn.getcwd(), ":p")
local deps = raiz .. ".tests/site"

vim.opt.runtimepath:remove(vim.fn.stdpath("config"))     -- fuera la config del usuario
vim.opt.runtimepath:append(raiz)                          -- el plugin bajo prueba
vim.opt.runtimepath:append(deps .. "/pack/deps/start/plenary.nvim")
vim.opt.packpath = deps

vim.opt.swapfile   = false      -- nada de archivos de intercambio en una carpeta temporal
vim.opt.shada      = ""         -- ni historial persistente entre ejecuciones
vim.opt.undofile   = false
vim.g.mapleader    = " "        -- fijar lo que el codigo pueda leer

vim.cmd("runtime plugin/plenary.vim")
