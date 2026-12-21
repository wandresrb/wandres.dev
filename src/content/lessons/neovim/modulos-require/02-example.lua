-- lua/mi/git.lua
local M = {}

local cache_rama                        -- privado: nadie fuera lo ve

local function ejecutar(cmd)            -- privado
  return vim.system(cmd, { text = true }):wait()
end

function M.rama()
  if cache_rama then return cache_rama end
  local r = ejecutar({ "git", "branch", "--show-current" })
  cache_rama = vim.trim(r.stdout or "")
  return cache_rama
end

function M.invalidar() cache_rama = nil end

return M                                -- sin esto, require devuelve true
