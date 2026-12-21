# El calculo que hace Git, hecho a mano
printf 'blob 5\0hola\n' | sha1sum
# 5c1b14949828006ed75a3e8858957f86a2f7e2eb  -

# El mismo calculo, hecho por Git
echo "hola" | git hash-object -t blob --stdin
# 5c1b14949828006ed75a3e8858957f86a2f7e2eb
