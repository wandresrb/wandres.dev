struct sqlite3_vfs {
  int  iVersion, szOsFile, mxPathname;
  const char *zName;                    /* el nombre con el que se registra */
  int (*xOpen)(sqlite3_vfs*, const char *zName, sqlite3_file*, int flags, int *pOut);
  int (*xDelete)(sqlite3_vfs*, const char *zName, int syncDir);
  int (*xAccess)(sqlite3_vfs*, const char *zName, int flags, int *pResOut);
  int (*xFullPathname)(sqlite3_vfs*, const char *zIn, int nOut, char *zOut);
  int (*xRandomness)(sqlite3_vfs*, int nByte, char *zOut);
  int (*xSleep)(sqlite3_vfs*, int microseconds);
  /* ... y las de carga dinamica, que en WebAssembly quedan a nulo ... */
};

struct sqlite3_io_methods {
  int  iVersion;
  int (*xClose)(sqlite3_file*);
  int (*xRead) (sqlite3_file*, void *buf, int iAmt, sqlite3_int64 iOfst);
  int (*xWrite)(sqlite3_file*, const void *buf, int iAmt, sqlite3_int64 iOfst);
  int (*xTruncate)(sqlite3_file*, sqlite3_int64 size);
  int (*xSync)(sqlite3_file*, int flags);
  int (*xFileSize)(sqlite3_file*, sqlite3_int64 *pSize);
  int (*xLock)(sqlite3_file*, int lockLevel);
  int (*xUnlock)(sqlite3_file*, int lockLevel);
  int (*xCheckReservedLock)(sqlite3_file*, int *pResOut);
  int (*xSectorSize)(sqlite3_file*);
  int (*xDeviceCharacteristics)(sqlite3_file*);
  /* xShmMap, xShmLock, xShmBarrier y xShmUnmap para la memoria compartida del WAL */
};
