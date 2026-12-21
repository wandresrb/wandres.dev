# drgn -c /var/crash/vmcore -s vmlinux
from drgn.helpers.linux import list_for_each_entry, for_each_task

# recorrer todas las tareas y encontrar las que estaban en estado D
for task in for_each_task():
    if task.__state == 0x2:      # TASK_UNINTERRUPTIBLE
        print(task.pid.value_(), task.comm.string_().decode())
