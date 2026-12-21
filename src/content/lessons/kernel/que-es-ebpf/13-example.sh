$ bpftool prog dump jited id 138
   0: push   %rbp
   1: mov    %rsp,%rbp
   4: xor    %eax,%eax      ; r0 = 0
   6: leave
   7: ret                   ; return r0
