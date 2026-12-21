/* espera a que ready valga 1 y adquiere; luego data es visible */
smp_cond_load_acquire(&ready, VAL == 1);
usar(data);
