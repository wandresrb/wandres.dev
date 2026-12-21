# aislar todo y arrancar un shell como PID 1 de su propio mundo
unshare --user --map-root-user \
        --mount --uts --ipc --net --pid --cgroup --fork \
        /bin/bash
