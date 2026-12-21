if (api->abi != CODEC_ABI) {                 /* antes de invocar nada */
    fprintf(stderr, "complemento %s: abi %u, esperada %u\n",
            ruta, api->abi, (unsigned)CODEC_ABI);
    dlclose(h);
    continue;
}
