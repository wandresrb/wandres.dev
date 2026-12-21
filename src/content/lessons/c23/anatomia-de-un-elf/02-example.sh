readelf -h ./prog          # cabecera completa: clase, tipo, entrada, phoff, shoff
file ./prog                # resumen legible: PIE, dinamico, con simbolos o sin ellos
xxd -l 16 ./prog           # los dieciseis bytes de e_ident en crudo
