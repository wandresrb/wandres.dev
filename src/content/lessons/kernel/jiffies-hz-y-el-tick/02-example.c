/* kernel/time/timekeeping.c */
void do_timer(unsigned long ticks)
{
	jiffies_64 += ticks;
	calc_global_load();
}
