public inline fun <T : Closeable?, R> T.use(block: (T) -> R): R { /* try, finally, close */ }

public inline fun <R> synchronized(lock: Any, block: () -> R): R { /* monitor y bloque */ }

public inline fun <T> Lock.withLock(action: () -> T): T {
    lock()
    try { return action() } finally { unlock() }
}
