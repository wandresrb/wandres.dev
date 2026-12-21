-- lua/mi/estado.lua
local M = {}

local cache = {}                         -- privado de verdad

function M.raiz(bufnr)
  bufnr = bufnr or vim.api.nvim_get_current_buf()
  if cache[bufnr] then return cache[bufnr] end
  cache[bufnr] = vim.fs.root(bufnr, { ".git", "Makefile" })
  return cache[bufnr]
end

function M.olvidar(bufnr) cache[bufnr] = nil end

return M
