-- Este bloque es atomico respecto a cualquier otra corrutina del estado.
cuenta.saldo = cuenta.saldo - importe
registro[#registro + 1] = importe
cuenta.movimientos = cuenta.movimientos + 1
