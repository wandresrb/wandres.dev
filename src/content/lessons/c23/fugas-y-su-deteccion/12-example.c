// __SANITIZE_ADDRESS__ lo define GCC; Clang define el mismo simbolo
// cuando se compila con -fsanitize=address desde la version 15.
#ifdef __SANITIZE_ADDRESS__
int __lsan_do_recoverable_leak_check(void);
#  define COMPROBAR_FUGAS() ((void)__lsan_do_recoverable_leak_check())
#else
#  define COMPROBAR_FUGAS() ((void)0)
#endif
