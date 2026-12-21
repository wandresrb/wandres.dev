#include <linux/bpf.h>
#include <bpf/bpf_helpers.h>

SEC("tp/syscalls/sys_enter_execve")
int cuenta_exec(void *ctx)
{
	bpf_printk("execve invocado\n");
	return 0;
}

char LICENSE[] SEC("license") = "GPL";
