// Produce siempre, aunque nadie mire: solo si la latencia inicial es critica
SharingStarted.Eagerly

// Arranca con el primer suscriptor y ya no se detiene: cuidado con las fugas
SharingStarted.Lazily

// La opcion sana en Android: se apaga al irse el ultimo, con margen para rotar
SharingStarted.WhileSubscribed(stopTimeoutMillis = 5_000)

// Ademas caduca la replica: al volver mucho despues, no se ven datos rancios
SharingStarted.WhileSubscribed(stopTimeoutMillis = 5_000, replayExpirationMillis = 0)
