/* sector_t SIEMPRE en unidades de 512 bytes, valga lo que valga el bloque fisico */
bio->bi_iter.bi_sector = 2048;    /* offset de 1 MiB en el dispositivo */
set_capacity(disk, 20971520);     /* 10 GiB = 20971520 sectores de 512 B */
