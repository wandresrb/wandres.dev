# el flujo completo, guardando cada intermedio
gcc -std=c23 -save-temps prog.c -o prog
ls prog.*      # prog.i  prog.s  prog.o  prog
