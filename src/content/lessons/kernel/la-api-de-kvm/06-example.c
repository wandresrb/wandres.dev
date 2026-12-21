int vcpufd = ioctl(vmfd, KVM_CREATE_VCPU, 0);
int mmap_size = ioctl(kvm, KVM_GET_VCPU_MMAP_SIZE, NULL);

struct kvm_run *run = mmap(NULL, mmap_size, PROT_READ | PROT_WRITE,
			   MAP_SHARED, vcpufd, 0);
