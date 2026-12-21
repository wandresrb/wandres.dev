api.nvim_set_option_value("buftype", "nofile", { buf = buf })
api.nvim_set_option_value("bufhidden", "wipe", { buf = buf })
api.nvim_set_option_value("swapfile", false, { buf = buf })
api.nvim_set_option_value("buflisted", false, { buf = buf })
