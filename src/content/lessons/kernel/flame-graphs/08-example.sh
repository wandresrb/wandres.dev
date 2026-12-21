# tiempo fuera de CPU: donde los hilos se bloquean, via BPF
sudo offcputime-bpfcc -df 30 > offcpu.folded
./flamegraph.pl --title "Off-CPU" --colors=io offcpu.folded > offcpu.svg
