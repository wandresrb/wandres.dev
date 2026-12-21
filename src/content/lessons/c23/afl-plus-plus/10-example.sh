# semillas: ficheros validos, pequenos y variados
afl-cmin -i ejemplos/ -o semillas/ -- ./fuzz_parser

# maestro: estrategias deterministas y planificacion equilibrada
afl-fuzz -i semillas/ -o salida/ -M principal -x formato.dict -- ./fuzz_parser

# secundarios: cada uno con planificacion de energia distinta
afl-fuzz -i semillas/ -o salida/ -S sec1 -p fast    -- ./fuzz_parser
afl-fuzz -i semillas/ -o salida/ -S sec2 -p explore -- ./fuzz_parser
afl-fuzz -i semillas/ -o salida/ -S sec3 -p exploit -c ./fuzz_parser_cmplog -- ./fuzz_parser
afl-whatsup salida/          # resumen agregado de todas las instancias
