# vmx = Intel VT-x, svm = AMD-V; si aparece, el hardware puede virtualizar
grep -Eo 'vmx|svm' /proc/cpuinfo | sort -u
lscpu | grep -i virtualization        # Virtualization: VT-x
