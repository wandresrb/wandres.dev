doble:
    lea  rax, [rdi+rdi]  ; ni push, ni sub rsp: marco puramente virtual
    ret
