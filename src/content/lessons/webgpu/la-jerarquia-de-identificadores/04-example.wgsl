// Con @workgroup_size(sx, sy, sz):
global_invocation_id = workgroup_id * vec3u(sx, sy, sz) + local_invocation_id
