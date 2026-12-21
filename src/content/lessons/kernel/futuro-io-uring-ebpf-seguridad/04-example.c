/* NVMe passthrough: comando NVMe crudo por el anillo, sin capa de bloque */
int ng = open("/dev/ng0n1", O_RDWR);
struct io_uring_sqe *sqe = io_uring_get_sqe(&ring);
struct nvme_uring_cmd *cmd = (struct nvme_uring_cmd *)sqe->cmd;
sqe->opcode   = IORING_OP_URING_CMD;
sqe->fd       = ng;
sqe->cmd_op   = NVME_URING_CMD_IO;
cmd->opcode   = nvme_cmd_read;          /* el opcode NVMe, no el de io_uring */
cmd->nsid     = 1;
cmd->addr     = (__u64)(uintptr_t)buf;
cmd->data_len = 4096;
io_uring_submit(&ring);
