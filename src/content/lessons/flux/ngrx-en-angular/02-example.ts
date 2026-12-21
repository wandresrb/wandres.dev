import { Component, inject } from '@angular/core'
import { Store } from '@ngrx/store'
import { seleccionarPendientes } from './tareas.selectors'
import { tareasActions } from './tareas.actions'

@Component({
  selector: 'app-tareas',
  template: `
    <p>Pendientes: {{ pendientes() }}</p>
    <button (click)="completar()">Completar una</button>
  `,
})
export class TareasComponent {
  private store = inject(Store)

  // selectSignal convierte el stream en una senal sincrona y legible en plantilla
  pendientes = this.store.selectSignal(seleccionarPendientes)

  completar() {
    this.store.dispatch(tareasActions.completarPrimera())
  }
}
