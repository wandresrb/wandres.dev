# la invocacion util, no la de la wiki
valgrind --leak-check=full --show-leak-kinds=all --track-origins=yes \
         --errors-for-leak-kinds=definite --error-exitcode=1 ./prog

# perfilado de montículo y conteo determinista de instrucciones
valgrind --tool=massif ./prog
valgrind --tool=callgrind --cache-sim=yes ./prog
