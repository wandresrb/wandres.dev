// La huella real del proceso y el margen que queda antes del limite
import os

func margenDeMemoria() -> (usadaMB: Double, disponibleMB: Double) {
    var info = task_vm_info_data_t()
    var contador = mach_msg_type_number_t(MemoryLayout<task_vm_info>.size / MemoryLayout<natural_t>.size)
    let resultado = withUnsafeMutablePointer(to: &info) {
        $0.withMemoryRebound(to: integer_t.self, capacity: Int(contador)) {
            task_info(mach_task_self_, task_flavor_t(TASK_VM_INFO), $0, &contador)
        }
    }
    let usada = resultado == KERN_SUCCESS ? Double(info.phys_footprint) : 0
    let disponible = Double(os_proc_available_memory())
    return (usada / 1_048_576, disponible / 1_048_576)
}
