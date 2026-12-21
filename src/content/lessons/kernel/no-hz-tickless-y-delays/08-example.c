/* contexto de proceso: esperar ~1 ms cediendo la CPU */
usleep_range(1000, 1200);   /* duerme; despierta entre 1,0 y 1,2 ms */

/* espera larga y tosca: 200 ms */
msleep(200);                /* duerme con granularidad de tick */
