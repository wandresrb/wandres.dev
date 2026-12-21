// dos formas de incrementar; la segunda es mas segura ante concurrencia
setCount(count() + 1);
setCount((n) => n + 1);
