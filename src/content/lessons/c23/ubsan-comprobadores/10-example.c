int v;
memcpy(&v, buf + 1, sizeof v);  /* correcto, alineado y sin aliasing ilegal */
