-- borrado total, como :bwipeout
api.nvim_buf_delete(buf, { force = false })

-- equivalente de :bdelete
vim.bo[buf].buflisted = false
api.nvim_buf_delete(buf, { unload = true })
