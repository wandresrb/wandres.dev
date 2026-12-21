/* fs/open.c y fs/namei.c (esquema de la cadena) */
do_sys_openat2()                 /* prepara flags y modo */
  -> do_filp_open()              /* orquesta la resolucion */
    -> path_openat()             /* asigna el struct file vacio */
      -> link_path_walk()        /* recorre los componentes intermedios */
      -> do_open() / open_last_lookups()  /* resuelve el ultimo y abre */
