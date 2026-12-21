# Enmarcar y enviar un initialize minimo a mano.
cuerpo='{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"processId":null,"rootUri":null,"capabilities":{}}}'
n=$(printf '%s' "$cuerpo" | wc -c)
printf 'Content-Length: %d\r\n\r\n%s' "$n" "$cuerpo" | lua-language-server
