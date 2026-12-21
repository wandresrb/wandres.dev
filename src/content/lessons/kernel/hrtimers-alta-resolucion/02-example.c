#include <linux/hrtimer.h>
#include <linux/ktime.h>

struct generador_audio {
	struct hrtimer	timer;
	ktime_t		periodo;      /* p. ej. 5,33 ms por buffer */
	void		*ring;
};
