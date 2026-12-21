# perfil global en vivo; -p limita a un proceso
sudo perf top
sudo perf top -p $(pgrep mi_prog) -g
