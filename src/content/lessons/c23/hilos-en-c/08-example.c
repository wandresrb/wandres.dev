for (int i = 0; i < N; i++)
    thrd_create(&h[i], trabajador, &i);   /* MAL: todos ven la misma i */
