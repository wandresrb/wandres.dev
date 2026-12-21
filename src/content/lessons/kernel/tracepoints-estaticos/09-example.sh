echo 1 > events/sched/sched_switch/enable
cat trace | head
#  bash-1934 [001] d..2. 5123.11: sched_switch: prev_comm=bash prev_pid=1934
#     ... ==> next_comm=swapper/1 next_pid=0 next_prio=120
echo 0 > events/sched/sched_switch/enable
