_Noreturn static void terminar(int codigo)
{
    syscall3(SYS_exit_group, codigo, 0, 0);
    __builtin_unreachable();
}
