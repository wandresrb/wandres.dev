/* muy simplificado: el world switch dentro de vcpu_enter_guest */
guest_state_enter_irqoff();
kvm_x86_call(vcpu_run)(vcpu);      /* VMLAUNCH/VMRESUME: aqui corre el invitado */
guest_state_exit_irqoff();         /* volvemos tras el VM exit */
exit_reason = kvm_x86_call(handle_exit)(vcpu, ...);
