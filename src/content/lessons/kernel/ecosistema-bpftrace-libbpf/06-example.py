from bcc import BPF

programa = r"""
int cuenta_exec(void *ctx) {
    bpf_trace_printk("execve\n");
    return 0;
}
"""

b = BPF(text=programa)
b.attach_kprobe(event=b.get_syscall_fnname("execve"), fn_name="cuenta_exec")
b.trace_print()   # imprime lo que el kernel emite por bpf_trace_printk
