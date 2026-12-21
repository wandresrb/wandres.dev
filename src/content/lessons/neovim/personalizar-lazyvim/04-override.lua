return {
  {
    "nvim-lualine/lualine.nvim",
    opts = function(_, opts)
      -- insertar en una lista que la distro ya pobló:
      table.insert(opts.sections.lualine_x, "  " .. os.date("%H:%M"))
      -- borrar algo que la distro puso:
      opts.sections.lualine_y = nil
      -- si modificas opts in situ no hace falta return;
      -- si devuelves una tabla, esa REEMPLAZA todo
      return opts
    end,
  },
}
