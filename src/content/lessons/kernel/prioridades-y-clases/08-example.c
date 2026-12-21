/* kernel/sched/sched.h: orden de declaracion = orden de prioridad */
extern const struct sched_class stop_sched_class;
extern const struct sched_class dl_sched_class;
extern const struct sched_class rt_sched_class;
extern const struct sched_class fair_sched_class;
extern const struct sched_class ext_sched_class;
extern const struct sched_class idle_sched_class;

#define for_each_class(class) \
	for_class_range(class, __sched_class_highest, __sched_class_lowest)
