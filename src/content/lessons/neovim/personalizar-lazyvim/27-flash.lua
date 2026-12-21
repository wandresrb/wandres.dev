return {
  "folke/flash.nvim",
  -- keys como función DESCARTA las de LazyVim y deja solo estas dos:
  keys = function()
    return {
      { "s", mode = { "n", "x", "o" }, function() require("flash").jump() end,       desc = "Flash: saltar" },
      { "S", mode = { "n", "x", "o" }, function() require("flash").treesitter() end, desc = "Flash: nodo" },
    }
  end,
}
