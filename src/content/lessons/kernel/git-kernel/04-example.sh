git log --oneline mm/slab.c          # historia resumida de un archivo
git log -p kernel/sched/fair.c        # con los diffs completos
git log --grep="race condition"       # commits que mencionan algo
git log -S "container_of" -- fs/       # commits que añadieron/quitaron ese texto
