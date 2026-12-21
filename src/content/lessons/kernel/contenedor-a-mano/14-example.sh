lsns -t pid -t net          # los namespaces vivos y su proceso lider
nsenter -t $(pidof nginx) -n -p -m ip addr   # entrar en la red y PIDs del contenedor
