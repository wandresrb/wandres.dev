struct clock_event_device {
	void	(*event_handler)(struct clock_event_device *);
	int	(*set_next_event)(unsigned long evt, struct clock_event_device *);
	int	(*set_state_periodic)(struct clock_event_device *);
	int	(*set_state_oneshot)(struct clock_event_device *);
	int	(*set_state_shutdown)(struct clock_event_device *);
	u64		max_delta_ns;
	u64		min_delta_ns;
	u32		mult;
	u32		shift;
	unsigned int	features;   /* CLOCK_EVT_FEAT_PERIODIC / ONESHOT */
	int		rating;
	/* ... */
};
