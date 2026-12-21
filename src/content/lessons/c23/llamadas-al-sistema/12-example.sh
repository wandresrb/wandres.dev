strace ./prog                        # todas las llamadas, en orden
strace -f -e trace=openat,read ./prog  # seguir hilos y filtrar por familia
strace -c ./prog                     # resumen: cuenta y tiempo por llamada
strace -p 1234 -y                    # adjuntarse a un proceso vivo, con nombres de fd
