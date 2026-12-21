$ perf stat ./mi_programa

 Performance counter stats for './mi_programa':

          1234,56 msec task-clock                #    0,998 CPUs utilized
                12      context-switches          #    9,720 /sec
                 3      cpu-migrations            #    2,430 /sec
               142      page-faults               #  115,02 /sec
     4.512.334.900      cycles                    #    3,655 GHz
     8.901.223.145      instructions              #    1,97  insn per cycle
     1.678.442.001      branches                  #    1,359 G/sec
        12.334.567      branch-misses             #    0,73% of all branches

       1,236900000 seconds time elapsed
