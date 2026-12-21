local uv = vim.uv or vim.loop
print(uv.version_string())   -- por ejemplo 1.51.0
print(uv.os_uname().sysname) -- Darwin, Linux, Windows_NT
