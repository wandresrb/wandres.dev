-- antes
local salida = vim.fn.systemlist('git status --porcelain')
if vim.v.shell_error ~= 0 then return end

-- después
local obj = vim.system({ 'git', 'status', '--porcelain' }, { text = true }):wait()
if obj.code ~= 0 then return end
local salida = vim.split(obj.stdout, '\n', { trimempty = true })
