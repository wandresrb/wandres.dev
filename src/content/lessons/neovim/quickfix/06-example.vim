" para una salida tipo  fichero:línea:columna: mensaje
:set errorformat=%f:%l:%c:%m

" y descartando las líneas de resumen
:set errorformat=%f:%l:%c:%m,%-G%.%#Summary%.%#
