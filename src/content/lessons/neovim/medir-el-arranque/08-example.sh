nvim -u NONE --startuptime /tmp/a.log +q          # sin configuracion, con plugins de runtime
nvim --noplugin --startuptime /tmp/b.log +q        # tu config, sin plugins del runtime
nvim -u /tmp/mitad.lua --startuptime /tmp/c.log +q # biseccion manual de tu propia config
