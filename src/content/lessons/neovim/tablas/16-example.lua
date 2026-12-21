local defecto = { ui = { border = "single", ancho = 80 }, srv = { "lua_ls" } }
local usuario = { ui = { border = "rounded" },            srv = { "clangd" } }

local plano = vim.tbl_extend("force", defecto, usuario)
-- plano.ui = { border = "rounded" }   se perdio ancho: solo un nivel

local hondo = vim.tbl_deep_extend("force", defecto, usuario)
-- hondo.ui = { border = "rounded", ancho = 80 }   se fusiono
-- hondo.srv = { "clangd" }                        la LISTA se reemplaza entera
