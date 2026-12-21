-- La forma corta: ¿tengo al menos esta versión?
if vim.fn.has("nvim-0.12") == 1 then
vim.o.autocomplete = true
end

-- La forma larga, cuando necesitas los números
local v = vim.version()          -- { major = 0, minor = 12, patch = 4, ... }
if vim.version.ge(v, { 0, 12, 2 }) then
-- ZR existe
end
