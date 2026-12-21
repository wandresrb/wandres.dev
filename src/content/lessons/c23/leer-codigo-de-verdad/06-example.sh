curl -sO https://sqlite.org/2024/sqlite-amalgamation-3450000.zip
unzip -o sqlite-amalgamation-3450000.zip && cd sqlite-amalgamation-3450000
gcc -std=c23 -g -O0 -DSQLITE_DEBUG shell.c sqlite3.c -o sqlite3 -lm
gdb -q ./sqlite3 -ex 'break sqlite3VdbeExec' -ex run   # el corazon de la VM
