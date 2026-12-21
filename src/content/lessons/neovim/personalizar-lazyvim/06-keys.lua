return {
  {
    "folke/flash.nvim",
    keys = {
      -- 1) DESACTIVAR un mapeo concreto de la distro: mismo lhs, valor false.
      --    Ojo: hay que declarar el MISMO modo que el original.
      { "S", mode = { "n", "x", "o" }, false },

      -- 2) SOBREESCRIBIR: mismo lhs con un rhs nuevo
      { "s", mode = { "n", "x", "o" }, function() require("flash").jump() end,
        desc = "Flash: saltar" },

      -- 3) AÑADIR: un lhs que la distro no usaba
      { "<leader>sj", function() require("flash").jump() end, desc = "Flash" },
    },
  },
}
