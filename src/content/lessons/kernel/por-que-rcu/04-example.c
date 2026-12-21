write_lock(&cfg_lock);     /* excluye a TODOS los lectores y escritores */
cfg->valor = nuevo;        /* modificacion in situ */
write_unlock(&cfg_lock);
