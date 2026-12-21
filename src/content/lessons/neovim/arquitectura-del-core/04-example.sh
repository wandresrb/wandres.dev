# El editor se describe a si mismo: nombres, tipos de argumento, version de la API
nvim --api-info | nvim -R -c 'set ft=msgpack' -
nvim --headless -c 'lua print(vim.inspect(vim.api.nvim_get_api_info()[2].version))' -c q
