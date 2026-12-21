# 1) Localiza el directorio de cache y vacíalo para partir de cero
nvim --headless +'lua print(vim.fn.stdpath("cache"))' +q
rm -rf "$(nvim --headless +'lua io.write(vim.fn.stdpath("cache"))' +q 2>&1)/luac"

# 2) Un arranque de calentamiento que reconstruye el cache
nvim --headless +q

# 3) Cinco medidas con cache caliente
for i in $(seq 5); do nvim --startuptime /tmp/con.log +q; tail -1 /tmp/con.log | awk '{print $1}'; done
