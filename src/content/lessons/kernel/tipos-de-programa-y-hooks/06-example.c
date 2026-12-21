#include <vmlinux.h>
#include <bpf/bpf_helpers.h>
#include <bpf/bpf_tracing.h>

SEC("fentry/tcp_v4_connect")
int BPF_PROG(al_connect, struct sock *sk)
{
	u16 dport = BPF_CORE_READ(sk, __sk_common.skc_dport);
	bpf_printk("connect al puerto %d\n", bpf_ntohs(dport));
	return 0;
}

char LICENSE[] SEC("license") = "GPL";
