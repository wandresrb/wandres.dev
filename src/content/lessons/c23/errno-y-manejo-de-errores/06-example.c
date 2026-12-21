int rc = pthread_mutex_lock(&m);
if (rc != 0) {                       // rc ES el codigo, errno no interviene
    fprintf(stderr, "lock: %s\n", strerror(rc));
}
