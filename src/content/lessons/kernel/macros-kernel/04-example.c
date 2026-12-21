if (unlikely(error))          // "esto casi nunca pasa"
    return -EINVAL;
if (likely(buffer_valido))    // "esto casi siempre pasa"
    procesar(buffer);
