ldd --version | head -1              # en glibc imprime su version; en musl falla o difiere
getconf GNU_LIBC_VERSION             # solo existe en glibc
