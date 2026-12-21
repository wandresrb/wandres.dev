# Aislamiento total: ningun archivo del usuario entra ni sale
export XDG_CONFIG_HOME="$PWD/.tests/config"
export XDG_DATA_HOME="$PWD/.tests/data"
export XDG_STATE_HOME="$PWD/.tests/state"
export XDG_CACHE_HOME="$PWD/.tests/cache"

nvim --headless -u tests/minimal_init.lua \
  -c "PlenaryBustedDirectory tests/ { minimal_init = 'tests/minimal_init.lua' }"
