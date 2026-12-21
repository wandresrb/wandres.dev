require("config.rust")  -- primero la config global, luego el plugin

vim.pack.add({
{
    src = "https://github.com/mrcjkb/rustaceanvim",
    version = vim.version.range("^9"),
},
})
