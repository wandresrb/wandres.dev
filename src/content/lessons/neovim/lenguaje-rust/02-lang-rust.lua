return {
"mrcjkb/rustaceanvim",
version = "^9",
lazy = false,
init = function()
    require("config.rust")  -- define vim.g.rustaceanvim antes de arrancar
end,
}
