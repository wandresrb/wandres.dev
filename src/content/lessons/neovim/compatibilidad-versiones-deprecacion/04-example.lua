-- Capacidad, no version: funciona igual en 0.9 y en el canal nocturno
local uv     = vim.uv or vim.loop
local islist = vim.islist or vim.tbl_islist
local hl     = vim.hl or vim.highlight

-- Existe la API nueva de configuracion de servidores de lenguaje
local tiene_lsp_config = type(vim.lsp.config) == "function"
