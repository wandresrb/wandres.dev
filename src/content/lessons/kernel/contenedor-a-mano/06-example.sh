# sin mapeos: el proceso se ve a si mismo como nadie
unshare --user /bin/bash -c 'id'
# uid=65534(nobody) gid=65534(nogroup)

# mapear a mano desde el padre: el 0 de dentro es tu UID 1000 de fuera
echo 'deny'      > /proc/$PID/setgroups   # requisito de seguridad desde 3.19
echo '0 1000 1'  > /proc/$PID/uid_map     # root interno -> usuario 1000
echo '0 1000 1'  > /proc/$PID/gid_map
