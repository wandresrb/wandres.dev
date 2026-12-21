vim.system({ 'rg', '--json', 'TODO' }, {
  cwd = vim.fs.root(0, '.git'),          -- raíz del repositorio, no el cwd de la ventana
  env = { RIPGREP_CONFIG_PATH = '' },    -- neutraliza la config personal del usuario
  text = true,
  timeout = 5000,                        -- milisegundos
}, on_done)
