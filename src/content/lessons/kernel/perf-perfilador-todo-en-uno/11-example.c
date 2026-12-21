#include <linux/perf_event.h>
#include <sys/syscall.h>
#include <sys/ioctl.h>
#include <unistd.h>

struct perf_event_attr attr = {
	.type           = PERF_TYPE_HARDWARE,
	.config         = PERF_COUNT_HW_INSTRUCTIONS,
	.size           = sizeof(attr),
	.disabled       = 1,
	.exclude_kernel = 1,     /* solo cuenta en espacio de usuario */
	.exclude_hv     = 1,
};

int fd = syscall(SYS_perf_event_open, &attr, 0, -1, -1, 0);
ioctl(fd, PERF_EVENT_IOC_RESET, 0);
ioctl(fd, PERF_EVENT_IOC_ENABLE, 0);

/* ... aqui corre la carga de trabajo a medir ... */

ioctl(fd, PERF_EVENT_IOC_DISABLE, 0);
long long instrucciones;
read(fd, &instrucciones, sizeof(instrucciones));
