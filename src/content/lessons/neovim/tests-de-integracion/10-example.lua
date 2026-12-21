-- Marcas invisibles: existen aunque nadie las dibuje
local ns = vim.api.nvim_create_namespace("miplugin")
local marcas = vim.api.nvim_buf_get_extmarks(buf, ns, 0, -1, { details = true })
assert.are.equal(1, #marcas)
assert.are.equal("WarningMsg", marcas[1][4].virt_text[1][2])

-- Diagnosticos publicados por tu plugin, y efectos de orquestacion
assert.are.equal(vim.diagnostic.severity.WARN, vim.diagnostic.get(buf, { namespace = ns })[1].severity)
assert.is_not_nil(vim.fn.maparg("gc", "n"))
assert.are.equal(1, #vim.api.nvim_get_autocmds({ group = "MiPlugin", event = "BufWritePost" }))
